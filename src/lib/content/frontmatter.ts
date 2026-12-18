/**
 * Minimal front-matter parser for the seed Markdown articles.
 * Supports `key: value`, quoted strings and inline arrays `[a, b]`, which is
 * all the seed files use. Avoids pulling a YAML parser into the bundle.
 */
export type FrontMatter = Record<string, string | string[]>

export function parseFrontMatter(source: string): { data: FrontMatter; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) return { data: {}, body: source }
  const [, head = '', body = ''] = match
  const data: FrontMatter = {}
  for (const line of head.split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/)
    if (!kv) continue
    const key = kv[1] as string
    const raw = (kv[2] ?? '').trim()
    if (raw.startsWith('[') && raw.endsWith(']')) {
      data[key] = raw
        .slice(1, -1)
        .split(',')
        .map((v) => unquote(v.trim()))
        .filter(Boolean)
    } else {
      data[key] = unquote(raw)
    }
  }
  return { data, body: body.trim() }
}

function unquote(value: string): string {
  const m = value.match(/^(['"])([\s\S]*)\1$/)
  return m ? (m[2] ?? '') : value
}
