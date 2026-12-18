import 'server-only'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

export type Database = NodePgDatabase<typeof schema>

declare global {
  var __meronixPool: Pool | undefined
}

/**
 * Returns the database, or null when DATABASE_URL is not configured.
 * Callers must handle null: public pages fall back to static seed content,
 * and write paths report a clear "not configured" error.
 * The pool is cached on globalThis so dev hot reloads don't leak connections.
 */
export function getDb(): Database | null {
  const url = process.env.DATABASE_URL
  if (!url) return null
  if (!globalThis.__meronixPool) {
    globalThis.__meronixPool = new Pool({
      connectionString: url,
      max: Number(process.env.DATABASE_POOL_MAX ?? 10),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    })
    globalThis.__meronixPool.on('error', (err) => console.error('[db] idle client error', err.message))
  }
  return drizzle(globalThis.__meronixPool, { schema })
}

export function requireDb(): Database {
  const db = getDb()
  if (!db) throw new DatabaseNotConfiguredError()
  return db
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super('DATABASE_URL is not configured.')
    this.name = 'DatabaseNotConfiguredError'
  }
}
