'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export function AdminNav({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname()
  return (
    <nav aria-label="Admin" className="overflow-x-auto px-3 pb-3 lg:pb-0">
      <ul className="flex gap-1 lg:flex-col">
        {items.map((i) => {
          const active = path === i.href || path.startsWith(i.href + '/')
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? 'page' : undefined}
                className={cn('block rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors', active ? 'bg-accent/15 text-fg' : 'text-fg-muted hover:bg-white/5 hover:text-fg')}
              >
                {i.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
