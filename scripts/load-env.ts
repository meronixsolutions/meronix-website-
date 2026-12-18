import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** Minimal .env loader for CLI scripts (Next.js loads env files itself at runtime). */
export function loadEnv(files = ['.env.local', '.env']) {
  for (const file of files) {
    const path = resolve(process.cwd(), file)
    if (!existsSync(path)) continue
    for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (!match) continue
      const [, key, raw] = match
      if (!key || process.env[key] !== undefined) continue
      process.env[key] = (raw ?? '').replace(/^(['"])(.*)\1$/, '$2')
    }
  }
}
