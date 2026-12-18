import type { Metadata } from 'next'
import Link from 'next/link'
import { Wordmark } from '@/components/brand/Logo'
import { NotFoundView } from '@/components/system/NotFoundView'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }

export default function RootNotFound() {
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-10">
        <div className="container-page flex h-[var(--header-h)] items-center">
          <Link href="/">
            <Wordmark />
            <span className="sr-only">, home</span>
          </Link>
        </div>
      </header>
      <main id="main">
        <NotFoundView />
      </main>
    </>
  )
}
