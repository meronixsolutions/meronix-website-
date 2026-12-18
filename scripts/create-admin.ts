/**
 * Creates (or resets the password of) an admin user.
 *
 * Usage:
 *   pnpm admin:create --email you@company.com --name "Your Name" [--role owner|editor|viewer]
 * The password is read from ADMIN_PASSWORD if set; otherwise a strong one is
 * generated and printed once. It is never written anywhere else.
 */
import { randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { hashPassword, passwordProblem } from '../src/server/auth/password'
import * as t from '../src/server/db/schema'
import { loadEnv } from './load-env'

loadEnv()

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : undefined
}

async function main() {
  const email = arg('email')?.trim().toLowerCase()
  const name = arg('name')?.trim() || 'Administrator'
  const role = (arg('role') ?? 'owner') as 'owner' | 'editor' | 'viewer'
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Pass a valid --email.')
  if (!['owner', 'editor', 'viewer'].includes(role)) throw new Error('--role must be owner, editor or viewer.')
  const generated = !process.env.ADMIN_PASSWORD
  const password = process.env.ADMIN_PASSWORD ?? randomBytes(18).toString('base64url')
  const problem = passwordProblem(password)
  if (problem) throw new Error(`ADMIN_PASSWORD: ${problem}`)

  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set.')
  const pool = new Pool({ connectionString: url, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined })
  const db = drizzle(pool, { schema: t })
  const passwordHash = await hashPassword(password)
  const existing = await db.query.adminUsers.findFirst({ where: eq(t.adminUsers.email, email) })
  if (existing) {
    await db.update(t.adminUsers).set({ passwordHash, role, name, isActive: true, failedLoginCount: 0, lockedUntil: null }).where(eq(t.adminUsers.id, existing.id))
    await db.delete(t.adminSessions).where(eq(t.adminSessions.userId, existing.id))
    console.log(`Updated ${email} (${role}); existing sessions were signed out.`)
  } else {
    await db.insert(t.adminUsers).values({ email, name, role, passwordHash })
    console.log(`Created ${email} (${role}).`)
  }
  if (generated) console.log(`Temporary password (shown once): ${password}\nSign in at /admin/login and change it under Account.`)
  await pool.end()
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
