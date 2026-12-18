import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'

/** Migrates the test database and empties every table before the run. Refuses to touch a database whose name lacks "test". */
export default async function setup() {
  const url = process.env.TEST_DATABASE_URL
  if (!url) throw new Error('Set TEST_DATABASE_URL to a disposable Postgres database (e.g. postgresql://…/meronix_test).')
  if (!/test/i.test(new URL(url).pathname)) throw new Error('TEST_DATABASE_URL must point at a database with "test" in its name; it is truncated.')
  const pool = new Pool({ connectionString: url })
  await migrate(drizzle(pool), { migrationsFolder: './drizzle' })
  const { rows } = await pool.query<{ tablename: string }>("select tablename from pg_tables where schemaname = 'public'")
  if (rows.length) await pool.query(`truncate ${rows.map((r) => `"${r.tablename}"`).join(', ')} restart identity cascade`)
  await pool.end()
}
