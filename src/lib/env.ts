import 'server-only'
import { z } from 'zod'

/**
 * Server environment. Parsed lazily so that a missing optional integration
 * never prevents the site from building; each integration checks for its own
 * configuration and falls back gracefully.
 */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().optional(),
  AUTH_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  INQUIRY_NOTIFICATION_EMAIL: z.string().optional(),
  SEND_CONFIRMATION_EMAILS: z.enum(['true', 'false']).optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  AI_PROVIDER: z.enum(['anthropic', 'openai-compatible', 'none']).optional(),
  AI_MODEL: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_COMPATIBLE_BASE_URL: z.string().optional(),
  OPENAI_COMPATIBLE_API_KEY: z.string().optional(),
  MEDIA_STORAGE_DIR: z.string().optional(),
  TRUST_PROXY_HEADERS: z.enum(['true', 'false']).optional(),
})

export type ServerEnv = z.infer<typeof schema>

let cached: ServerEnv | null = null

export function env(): ServerEnv {
  if (!cached) cached = schema.parse(process.env)
  return cached
}

/** A per-deployment secret used for hashing and signing. Required in production. */
export function authSecret(): string {
  const secret = env().AUTH_SECRET
  if (secret && secret.length >= 32) return secret
  if (env().NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET must be set to at least 32 characters in production.')
  }
  return 'development-only-secret-do-not-use-in-production-0123456789'
}
