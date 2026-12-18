import 'server-only'
import type { z } from 'zod'

export function json<T>(data: T, init?: ResponseInit) {
  return Response.json({ data }, { ...init, headers: { 'Cache-Control': 'no-store', ...init?.headers } })
}

export function apiError(status: number, error: string, extra?: Record<string, unknown>, headers?: HeadersInit) {
  return Response.json({ error, ...extra }, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

/** Reads a JSON body with a hard size cap so oversized payloads are rejected before parsing. */
export async function readJson(req: Request, maxBytes = 64 * 1024): Promise<unknown> {
  const len = Number(req.headers.get('content-length') ?? 0)
  if (len > maxBytes) throw new BodyError(413, 'That request is too large.')
  const ct = req.headers.get('content-type') ?? ''
  if (!ct.includes('application/json')) throw new BodyError(415, 'Expected JSON.')
  const text = await req.text()
  if (text.length > maxBytes) throw new BodyError(413, 'That request is too large.')
  try {
    return JSON.parse(text)
  } catch {
    throw new BodyError(400, 'The request could not be read.')
  }
}

export class BodyError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

export function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_'
    ;(out[key] ??= []).push(issue.message)
  }
  return out
}
