/**
 * Renders JSON-LD safely. `<` is escaped so no string inside the data can
 * close the script element (prevents script injection via content).
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
