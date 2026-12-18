import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { LogoMark } from '@/components/brand/Logo'
import { AdminNav } from '@/components/admin/AdminNav'
import { can, requireAdmin } from '@/server/auth/session'
import { logout } from '../(auth)/login/actions'

export const metadata: Metadata = { title: { default: 'Admin', template: '%s · Meronix admin' }, robots: { index: false, follow: false } }

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin()
  const items = [
    { href: '/admin/dashboard', label: 'Dashboard' },
    { href: '/admin/inquiries', label: 'Inquiries' },
    { href: '/admin/articles', label: 'Articles' },
    { href: '/admin/case-studies', label: 'Case studies' },
    { href: '/admin/services', label: 'Services' },
    { href: '/admin/media', label: 'Media' },
    { href: '/admin/subscribers', label: 'Subscribers' },
    ...(can(user, 'owner')
      ? [
          { href: '/admin/settings', label: 'Settings' },
          { href: '/admin/users', label: 'Users' },
          { href: '/admin/audit', label: 'Audit log' },
        ]
      : []),
    { href: '/admin/account', label: 'Account' },
  ]
  return (
    <div className="min-h-svh bg-void lg:grid lg:grid-cols-[15rem_1fr]">
      <a href="#admin-main" className="skip-link">
        Skip to content
      </a>
      <aside className="border-b border-line bg-ink lg:sticky lg:top-0 lg:h-svh lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-3 p-5">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <LogoMark className="h-6 w-6 text-bone" />
            <span className="font-mono text-xs tracking-[0.2em]">ADMIN</span>
          </Link>
          <Link href="/" className="text-xs text-fg-subtle hover:text-fg">
            View site ↗
          </Link>
        </div>
        <AdminNav items={items} />
        <div className="border-t border-line p-5 text-xs text-fg-subtle lg:absolute lg:inset-x-0 lg:bottom-0">
          <p className="text-fg">{user.name}</p>
          <p>
            {user.email} · {user.role}
          </p>
          <form action={logout} className="mt-3">
            <button type="submit" className="underline underline-offset-4 hover:text-fg">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main id="admin-main" className="min-w-0 p-5 md:p-10">
        {children}
      </main>
    </div>
  )
}
