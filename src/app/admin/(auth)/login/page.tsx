import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Wordmark } from '@/components/brand/Logo'
import { getSessionUser } from '@/server/auth/session'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false } }

export default async function LoginPage() {
  if (await getSessionUser()) redirect('/admin/dashboard')
  return (
    <main id="main" className="grid min-h-svh place-items-center bg-void px-4">
      <div className="w-full max-w-sm">
        <Wordmark />
        <h1 className="mt-12 font-display text-3xl font-medium tracking-display">Admin sign in</h1>
        <p className="mt-2 text-sm text-fg-subtle">For the Meronix team. Sessions expire after 12 hours.</p>
        <div className="mt-10">
          <LoginForm />
        </div>
      </div>
    </main>
  )
}
