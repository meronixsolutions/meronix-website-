/** Typed JSON POST helper for client forms. Never throws; returns a discriminated result. */
export type ApiResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string[]>; status: number }

export async function postJson<T = unknown>(url: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    })
    const json = (await res.json().catch(() => ({}))) as { data?: T; error?: string; fieldErrors?: Record<string, string[]> }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: json.error ?? (res.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : 'Something went wrong. Please try again.'),
        fieldErrors: json.fieldErrors,
      }
    }
    return { ok: true, data: json.data as T }
  } catch {
    return { ok: false, status: 0, error: 'We could not reach the server. Check your connection and try again.' }
  }
}
