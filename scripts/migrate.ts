/**
 * Applies pending SQL migrations from ./drizzle.
 * Usage: pnpm db:migrate   (reads DATABASE_URL from the environment or .env.local)
 */
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'
import { loadEnv } from './load-env'

loadEnv()

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set.')
  const pool = new Pool({ connectionString: url, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined })
  const db = drizzle(pool)
  console.log('Applying migrations…')
  await migrate(db, { migrationsFolder: './drizzle' })
  console.log('Migrations applied.')
  await pool.end()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
