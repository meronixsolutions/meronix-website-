'use client'

import { useState } from 'react'

/** Share links without third-party scripts or tracking pixels. */
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const links = [
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: 'X', href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { label: 'WhatsApp', href: `https://wa.me/?text=${t}%20${u}` },
    { label: 'Email', href: `mailto:?subject=${t}&body=${u}` },
  ]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div>
      <p className="label text-fg-subtle">Share</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              target={l.label === 'Email' ? undefined : '_blank'}
              rel="noopener noreferrer"
              className="inline-block rounded-full border border-line-strong px-3 py-1.5 text-sm text-fg-muted transition-colors hover:border-fg hover:text-fg"
            >
              {l.label}
              {l.label !== 'Email' && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={copy} className="rounded-full border border-line-strong px-3 py-1.5 text-sm text-fg-muted transition-colors hover:border-fg hover:text-fg">
            {copied ? 'Link copied' : 'Copy link'}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Link copied to clipboard' : ''}
          </span>
        </li>
      </ul>
    </div>
  )
}
