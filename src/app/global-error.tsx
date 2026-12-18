'use client'

/** Last-resort error boundary: renders its own document with inline styles only. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#07060b', color: '#f3eee6', fontFamily: 'system-ui, sans-serif' }}>
        <main style={{ maxWidth: 560, padding: 32 }}>
          <p style={{ color: '#ff5b1f', letterSpacing: '0.2em', fontSize: 12, textTransform: 'uppercase' }}>Meronix Solutions</p>
          <h1 style={{ fontSize: 40, lineHeight: 1.05, margin: '16px 0' }}>Something went wrong.</h1>
          <p style={{ opacity: 0.7 }}>Please try again. If the problem continues, come back a little later.</p>
          <button onClick={reset} style={{ marginTop: 24, background: '#ff5b1f', color: '#07060b', border: 0, borderRadius: 999, padding: '12px 22px', fontSize: 16, cursor: 'pointer' }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
