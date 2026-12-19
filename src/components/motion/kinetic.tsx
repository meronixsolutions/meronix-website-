import { cloneElement, Fragment, isValidElement, type ReactNode } from 'react'

/**
 * Server-side text splitting for kinetic type. Strings are split into words
 * (kept unbreakable) and letters (`.kc`, each with its index in `--ci`), so
 * CSS can stagger them and the motion engine can move them one by one.
 * Elements inside (italic spans, line breaks) are preserved.
 *
 * The split copy is decorative: callers hide it from assistive technology
 * and expose the plain text instead (see `plainText`).
 */
export function kinetic(node: ReactNode, start = 0): ReactNode {
  let index = start
  const walk = (n: ReactNode, key: string): ReactNode => {
    if (typeof n === 'string' || typeof n === 'number') {
      const parts = String(n).split(/(\s+)/)
      return parts.map((part, w) => {
        if (!part) return null
        if (/^\s+$/.test(part)) return <Fragment key={`${key}s${w}`}> </Fragment>
        return (
          <span key={`${key}w${w}`} className="kw">
            {Array.from(part).map((ch) => {
              const ci = index++
              return (
                <span key={ci} className="kc" style={{ ['--ci' as string]: ci }}>
                  {ch}
                </span>
              )
            })}
          </span>
        )
      })
    }
    if (Array.isArray(n)) return n.map((child, i) => <Fragment key={`${key}a${i}`}>{walk(child, `${key}a${i}`)}</Fragment>)
    if (isValidElement<{ children?: ReactNode }>(n)) {
      if (n.props.children == null) return n
      return cloneElement(n, undefined, walk(n.props.children, `${key}e`))
    }
    return n
  }
  return walk(node, 'k')
}

/** The readable text of a node tree, for accessible names. */
export function plainText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(plainText).join(' ').replace(/\s+/g, ' ').trim()
  if (isValidElement<{ children?: ReactNode }>(node)) return plainText(node.props.children)
  return ''
}
