import Link from 'next/link'
import type { ComponentProps } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { slugify } from '@/lib/utils'

function text(children: unknown): string {
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(text).join('')
  if (children && typeof children === 'object' && 'props' in children) return text((children as { props: { children?: unknown } }).props.children)
  return ''
}

/** Extracts level-two headings for the table of contents, using the same ids the renderer assigns. */
export function headingsFrom(markdown: string) {
  return [...markdown.matchAll(/^##\s+(.+)$/gm)].map((m) => {
    const title = m[1]!.replace(/[*_`]/g, '').trim()
    return { id: slugify(title), title }
  })
}

/**
 * Renders article Markdown. Raw HTML in Markdown is NOT rendered (react-markdown
 * default), so editor content cannot inject scripts. External links open safely.
 */
export function ArticleBody({ markdown }: { markdown: string }) {
  return (
    <div className="prose-meronix">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h2 id={slugify(text(children))}>{children}</h2>,
          h2: ({ children }) => <h2 id={slugify(text(children))}>{children}</h2>,
          a: ({ href = '', children }: ComponentProps<'a'>) => {
            if (href.startsWith('/') || href.startsWith('#')) return <Link href={href}>{children}</Link>
            return (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )
          },
          // Article images can come from any media path with unknown dimensions, so a plain lazy <img> is used.
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ src, alt }) => (typeof src === 'string' ? <img src={src} alt={alt ?? ''} loading="lazy" decoding="async" /> : null),
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  )
}
