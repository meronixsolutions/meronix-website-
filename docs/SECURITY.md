# Security and privacy

This describes the controls that exist in the code. It is not a compliance certification; no external audit has been done.

## Admin

- Passwords: scrypt (N=2^15, r=8, p=1), minimum 12 characters, constant-time comparison. Unknown emails still run a hash comparison so response time does not reveal accounts.
- Lockout after 5 failed attempts for 15 minutes, plus a rate limit of 10 attempts per 15 minutes per IP and email.
- Sessions: 32 random bytes in an `HttpOnly`, `SameSite=Lax`, `Secure` (production, `__Host-` prefixed) cookie; only a SHA-256 hash is stored. 12-hour lifetime. Role or status changes and password resets end the user's sessions; changing your own password ends your other sessions.
- Roles are checked on the server for every page, export and action (`requireAdmin`, `adminAction`). Server actions are protected by Next.js origin checks.
- Every write, export, sign-in and failed sign-in is recorded in the audit log.

## Public endpoints

- Same-origin check (`Origin` / `Sec-Fetch-Site`) on all POST APIs; cross-site requests get 403.
- Rate limits (Postgres-backed, memory fallback): inquiries 5 per 10 min, newsletter 5 per 10 min, assistant 12 per 5 min and 80 per day, analytics 120 per minute, per hashed IP.
- Request bodies are size-capped, content-type checked and validated with Zod. Unknown fields are dropped.
- Spam: hidden honeypot, minimum completion time, link-count heuristic, optional Cloudflare Turnstile. Spam receives the same success response so bots learn nothing.
- Markdown is rendered without raw HTML. CSV exports neutralise spreadsheet formulas.
- Uploads: images only, type decided by magic bytes, SVG refused, 5 MB cap, served with `nosniff` and a sandboxing CSP.

## Headers

Content-Security-Policy (`default-src 'self'`, no plugins, `frame-ancestors 'none'`, `form-action 'self'`), HSTS with preload in production, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`.

**Known trade-off:** `script-src` includes `'unsafe-inline'` because statically generated pages cannot carry a per-request nonce and Next.js emits inline bootstrap scripts. Moving to nonces would require rendering every page dynamically, at a cost in speed. All user-supplied content is escaped by React, and raw HTML is never rendered.

## Secrets

No credentials are in the repository. All secrets come from environment variables (`.env.local` is git-ignored). The repository is public, so keep it that way.

## Analytics

Cookie-free and first-party (`/api/events`). Visitors sending Do Not Track or Global Privacy Control are not counted. Stored: event name, path, referrer host, device class and simple properties. Not stored: IP addresses, user agents, user IDs or any cross-site identifier. The public site sets no cookies; only admins receive a session cookie.

## Personal data

- IP addresses are only kept as an HMAC hash keyed by `AUTH_SECRET` and the date, so they rotate daily and cannot be reversed or linked across days.
- Inquiry data is kept until deleted. Owners can delete an inquiry permanently from its page (for erasure requests). Retention periods must be decided by Meronix and written into the privacy policy (currently a labelled placeholder).
- The AI assistant, when enabled, sends the visitor's messages to Anthropic to generate answers. The privacy policy says so, and the assistant tells visitors not to share sensitive information.
