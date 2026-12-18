# Setup

## Requirements

- Node.js 22 or newer, pnpm 10 (`corepack enable`)
- PostgreSQL 15 or newer (optional for browsing, required for forms and the admin)

## 1. Install and configure

```bash
pnpm install
cp .env.example .env.local
```

Set at least `DATABASE_URL`. Every other integration is optional in development; see the comments in `.env.example`.

Create a local database, for example:

```bash
createuser meronix --pwprompt
createdb -O meronix meronix
```

## 2. Database

```bash
pnpm db:migrate   # applies SQL migrations from ./drizzle
pnpm db:seed      # loads services, categories, authors, articles, demo case studies and default settings
```

The seed is idempotent: it only inserts what is missing. `pnpm db:seed --force` overwrites existing rows with the seed versions (it does not touch inquiries, subscribers or users).

After changing `src/server/db/schema.ts`, run `pnpm db:generate --name short_description` to create a migration, review the SQL, then `pnpm db:migrate`.

## 3. Admin account

```bash
pnpm admin:create --email you@yourdomain.com --name "Your Name" --role owner
```

A temporary password is printed once (or set `ADMIN_PASSWORD` in the environment for that command). Sign in at `/admin/login` and change it under **Account**. Running the command again for an existing email resets the password and signs that user out everywhere.

Roles: **owner** (everything, including settings, users and the audit log), **editor** (content and inquiries), **viewer** (read only).

## 4. Run

```bash
pnpm dev
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin
- 3D quality override for testing: add `?gl=off|low|medium|high|force` to any URL.

Without `RESEND_API_KEY`, emails (inquiry notifications, newsletter confirmations) are printed to the server console in development, so you can follow the confirmation link from there.
