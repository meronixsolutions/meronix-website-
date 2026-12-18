# Architecture

## Overview

```
Browser ──► Next.js 16 (App Router, React 19)
              ├─ (site)   public pages: static/ISR, revalidated every 5 min and on admin edits
              ├─ admin    server-rendered, session-protected, server actions for writes
              ├─ api      JSON endpoints: inquiries, newsletter, assistant, events, health
              └─ media    serves uploaded images from Postgres with immutable caching
                    │
                    ├─ src/server/repositories/content.ts  ── Postgres (Drizzle) ──┐
                    │                                        └─ fallback: /content (typed seed files)
                    ├─ src/server/services/*   inquiries, newsletter
                    ├─ src/server/email        Resend HTTP API (logs in development)
                    ├─ src/server/assistant    Claude via @anthropic-ai/sdk, or labelled guided mode
                    └─ src/server/security     same-origin checks, rate limits, spam heuristics, Turnstile
```

### Principles

- **The public site never depends on optional services.** No database: seed content is served. A database error: seed content is served and the error is logged. No WebGL: a designed poster is shown. No AI key: the guided assistant answers and says it is not AI.
- **One source of truth for claims.** `content/company.ts` holds the approved facts. The assistant's system prompt is built only from it and the service documents.
- **Validate at every boundary.** Zod schemas in `src/lib/content/schemas.ts` and `src/lib/validation/inquiry.ts` validate seed files, database documents, admin forms and API bodies alike.

## Rendering

- Public pages are statically generated with `revalidate = 300`. Admin writes call `revalidatePath('/', 'layout')`, so edits appear at once.
- The 3D world (`src/components/three`) is a client island. `quality.ts` decides per device whether to render WebGL and at which tier (high, medium, low), honouring `prefers-reduced-motion`, Save-Data and slow connections. The hero defers three.js until the browser is idle.
- `src/proxy.ts` (Next 16's replacement for middleware) redirects anonymous `/admin` requests to the login page; every admin page and action also checks the session and role on the server.

## Data model

Defined in `src/server/db/schema.ts`; migrations in `./drizzle`.

| Table | Purpose |
| --- | --- |
| `inquiries` | Every lead (message, consultation, project brief, assessment) with a pipeline `status`, a readable `reference` (MX-YYMMDD-XXXX), attribution and a JSON `payload` for type-specific details |
| `inquiry_notes` | Internal notes on a lead |
| `newsletter_subscribers` | Double opt-in state; only a hash of the confirmation token is stored |
| `services`, `case_studies` | Validated JSON documents plus the columns needed to query them |
| `articles`, `categories`, `authors` | Insights; `articles.search` is a generated `tsvector` for full-text search |
| `media`, `media_blobs` | Image metadata and bytes |
| `site_settings` | One `site` document: contact details, switches, navigation, SEO defaults |
| `admin_users`, `admin_sessions`, `audit_log` | Accounts, hashed session tokens, change history |
| `analytics_events` | Cookie-free page views and tool events (no IPs, no identifiers) |
| `rate_limits` | Fixed-window counters shared across server instances |

## Key flows

**Inquiry:** form (React Hook Form + Zod) → `POST /api/inquiries` → same-origin check → rate limit → schema → honeypot, timing and link heuristics (+ Turnstile if configured) → stored → team notified by email with a link to the admin record → optional confirmation to the visitor. Spam is stored with status `spam` and no emails.

**Newsletter:** `POST /api/newsletter` stores a pending row with a hashed token and emails a confirmation link. Confirming clears the token. Unsubscribe links are HMAC-signed per subscriber and included in the admin export for whichever tool sends the newsletter.

**Assistant:** `GET /api/assistant` reports the mode. In AI mode, `POST` streams plain text from Claude (system prompt cached, `effort: low`, server-side refusal fallback). In guided mode it returns keyword-routed answers written from approved content.

## Internationalisation

English only, written for an international audience. Regional behaviour is driven by a visitor-selectable region (India, US, UK, Europe, International) guessed from the browser time zone, never from IP: currency for budget bands, phone placeholders, date formats, and preferred meeting times converted to Pune time for the team. Adding languages would mean introducing locale routing (`/[locale]`) and moving copy out of `content/*.ts` into message catalogues.
