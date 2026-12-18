# Meronix Solutions — website

The digital flagship of **Meronix Solutions**, a growth marketing and business strategy consultancy headquartered in Pune, India, working with SMEs in India, the US, the UK and Europe.

> Your business. Our expertise. Shared growth. · One call away from a solution.

It is a multi-page Next.js site with a procedural 3D world, interactive tools (growth assessment, project builder, service explorer, industry atlas, growth journey), an Insights publication, a lead pipeline and a full admin/CMS.

## Quick start

```bash
pnpm install
cp .env.example .env.local        # fill in DATABASE_URL at least
pnpm db:migrate && pnpm db:seed   # create tables, load starter content
pnpm admin:create --email you@yourdomain.com --name "Your Name" --role owner
pnpm dev                          # http://localhost:3000, admin at /admin
```

The site also runs with **no database**: public pages are served from the typed content in `/content`, and forms explain that they are temporarily unavailable in production.

## What's where

| Area | Path |
| --- | --- |
| Pages (App Router) | `src/app/(site)` public, `src/app/admin` admin, `src/app/api` endpoints |
| Approved company facts and seed content | `content/` |
| Components | `src/components` (3D in `three/`, tools in `interactive/`, forms in `forms/`) |
| Server code | `src/server` (database, auth, email, security, services, assistant) |
| Shared logic and schemas | `src/lib` |
| Tests | `tests/unit`, `tests/integration`, `tests/e2e` |

## Documentation

- [Setup](docs/SETUP.md) — local development, database, admin accounts
- [Deployment](docs/DEPLOYMENT.md) — hosting, environment variables, launch steps
- [Testing](docs/TESTING.md) — unit, database, end-to-end and accessibility tests
- [Architecture](docs/ARCHITECTURE.md) — how the pieces fit, data model, rendering
- [Security](docs/SECURITY.md) — threat model, controls, privacy
- [Design system](docs/DESIGN-SYSTEM.md) and [Brand](docs/BRAND.md)
- [Content guide](docs/CONTENT.md) — using the admin, placeholders, the rules on claims
- [Launch checklist and known limitations](docs/CHECKLIST.md)
- [Completion report](docs/COMPLETION-REPORT.md)

## Scripts

`pnpm dev` · `pnpm build` · `pnpm start` · `pnpm check` (typecheck + lint + unit tests) · `pnpm test:integration` · `pnpm test:e2e` · `pnpm db:migrate` · `pnpm db:seed` · `pnpm admin:create`
