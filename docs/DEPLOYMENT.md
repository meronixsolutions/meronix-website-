# Deployment

The site is a standard Next.js 16 application. Any Node.js host works; Vercel is the simplest.

## Infrastructure

| Need | Recommendation |
| --- | --- |
| App hosting | Vercel, or any Node 22 host running `pnpm build && pnpm start` |
| Database | Managed PostgreSQL (Neon, Supabase, RDS, Cloud SQL). Set `DATABASE_SSL=true` when the provider requires TLS |
| Email | Resend, with a verified sending domain |
| Bot protection (optional) | Cloudflare Turnstile |
| AI assistant (optional) | Anthropic API key |

Uploaded images are stored in Postgres (`media_blobs`), so no separate file storage is needed. Uploads are capped at 5 MB each.

## Environment variables (production)

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://` canonical origin. Robots allow indexing only on an `https://` URL (or Vercel production). |
| `DATABASE_URL` | yes | Without it, inquiries are refused with a clear message unless email delivery is configured. |
| `AUTH_SECRET` | yes | 32+ random characters. The app refuses to hash IPs or sign links without it in production. |
| `RESEND_API_KEY`, `EMAIL_FROM` | strongly recommended | Lead notifications and newsletter confirmations. |
| `INQUIRY_NOTIFICATION_EMAIL` | recommended | Where new leads are sent (falls back to the public contact email in Settings). |
| `SEND_CONFIRMATION_EMAILS` | optional | `true` to acknowledge each submission by email. |
| `TRUST_PROXY_HEADERS` | on Vercel/Cloudflare | `true` so rate limits see real visitor IPs. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | optional | Adds a challenge to public forms. |
| `AI_PROVIDER`, `ANTHROPIC_API_KEY`, `AI_MODEL` | optional | `AI_PROVIDER=anthropic` plus a key turns on the Claude-powered assistant. Default model `claude-opus-5-5`; a smaller model such as `claude-haiku-5-5` costs less per message. |

Never commit real values. `.env.local` is git-ignored.

## First deployment

1. Create the database and set the variables above.
2. Run migrations against production: `DATABASE_URL=… pnpm db:migrate` (from CI or your machine).
3. Optionally seed starter content: `DATABASE_URL=… pnpm db:seed`.
4. Create the first owner: `DATABASE_URL=… pnpm admin:create --email … --name … --role owner`.
5. Deploy. On Vercel: import the repository, framework preset Next.js, install command `pnpm install`, build command `pnpm build`.
6. Sign in at `/admin` and work through the **Launch readiness** panel on the dashboard (see [CHECKLIST.md](CHECKLIST.md)).

## Updates

Push to `main`. Run `pnpm db:migrate` before (or as part of) any release that adds a migration in `./drizzle`. Content edits in the admin refresh public pages immediately; otherwise content pages revalidate every 5 minutes and the sitemap and RSS feed every hour.

## Domains and email

Point the domain at the host, set `NEXT_PUBLIC_SITE_URL` to it, and add Resend's DNS records (SPF, DKIM) so mail from `EMAIL_FROM` is delivered. Submit `https://<domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
