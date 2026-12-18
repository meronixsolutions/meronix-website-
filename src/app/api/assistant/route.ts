import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { env } from '@/lib/env'
import { apiError, BodyError, readJson } from '@/server/api'
import { buildSystemPrompt } from '@/server/assistant/knowledge'
import { guidedReply } from '@/server/assistant/guided'
import { getServices, getSiteSettings } from '@/server/repositories/content'
import { rateLimit } from '@/server/security/rate-limit'
import { clientIp, hashIp, isSameOrigin } from '@/server/security/request'

export const dynamic = 'force-dynamic'

const DEFAULT_MODEL = 'claude-opus-5-5'

const body = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(1200) }))
    .min(1)
    .max(16)
    .refine((m) => m[0]?.role === 'user' && m.at(-1)?.role === 'user', 'The conversation must start and end with a visitor message.'),
})

function aiConfigured() {
  const e = env()
  return e.AI_PROVIDER === 'anthropic' && Boolean(e.ANTHROPIC_API_KEY)
}

/** Lets the widget label itself correctly before the first message. */
export async function GET() {
  return Response.json({ data: { mode: aiConfigured() ? 'ai' : 'guided' } }, { headers: { 'Cache-Control': 'no-store' } })
}

let client: Anthropic | null = null
function anthropic() {
  client ??= new Anthropic({ apiKey: env().ANTHROPIC_API_KEY, maxRetries: 1, timeout: 45_000 })
  return client
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return apiError(403, 'Not allowed.')
  const settings = await getSiteSettings()
  if (!settings.assistantEnabled) return apiError(404, 'The assistant is turned off.')

  const ipHash = hashIp(clientIp(req))
  const burst = await rateLimit(`assistant:${ipHash}`, 12, 60 * 5)
  const daily = await rateLimit(`assistant-day:${ipHash}`, 80, 60 * 60 * 24)
  if (!burst.ok || !daily.ok) {
    return apiError(429, 'You have sent a lot of messages in a short time. Please wait a little, or contact the team directly at /contact.', undefined, {
      'Retry-After': String(Math.max(burst.retryAfterSeconds, burst.ok ? 0 : 1)),
    })
  }

  let raw: unknown
  try {
    raw = await readJson(req, 32 * 1024)
  } catch (e) {
    return e instanceof BodyError ? apiError(e.status, e.message) : apiError(400, 'The request could not be read.')
  }
  const parsed = body.safeParse(raw)
  if (!parsed.success) return apiError(422, 'That message could not be sent. Please keep it under 1,200 characters.')
  const { messages } = parsed.data

  const services = await getServices()

  if (!aiConfigured()) {
    const last = messages.at(-1)!.content
    const reply = guidedReply(
      last,
      services.map((s) => ({ slug: s.slug, name: s.name, summary: s.summary, keywords: [s.shortName, ...s.keywords] })),
    )
    return Response.json({ data: { mode: 'guided', ...reply } }, { headers: { 'Cache-Control': 'no-store' } })
  }

  const model = env().AI_MODEL || DEFAULT_MODEL
  const system = buildSystemPrompt(services)
  const encoder = new TextEncoder()

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const s = anthropic().beta.messages.stream(
          {
            model,
            max_tokens: 4000,
            betas: ['server-side-fallback-2026-07-01'],
            fallbacks: 'default',
            output_config: { effort: 'low' },
            system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
            messages,
          },
          { signal: req.signal },
        )
        for await (const event of s) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
        const final = await s.finalMessage()
        if (final.stop_reason === 'refusal') {
          controller.enqueue(encoder.encode('\n\nI can’t help with that here. For questions about working with Meronix, the team is happy to help at /contact.'))
        } else if (final.stop_reason === 'max_tokens') {
          controller.enqueue(encoder.encode('…'))
        }
        controller.close()
      } catch (err) {
        if (err instanceof Anthropic.RateLimitError) console.error('[assistant] provider rate limited')
        else if (err instanceof Anthropic.AuthenticationError) console.error('[assistant] provider authentication failed; check ANTHROPIC_API_KEY')
        else if (err instanceof Anthropic.APIError) console.error(`[assistant] provider error ${err.status}`)
        else if ((err as Error).name !== 'AbortError') console.error('[assistant] stream failed', (err as Error).message)
        try {
          controller.enqueue(encoder.encode('\n\nSorry, I could not finish that answer. Please try again, or contact the team at /contact.'))
          controller.close()
        } catch {
          /* client went away */
        }
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Assistant-Mode': 'ai', 'X-Content-Type-Options': 'nosniff' },
  })
}
