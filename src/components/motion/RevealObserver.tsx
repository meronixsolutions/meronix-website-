'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * One IntersectionObserver for the whole document. Elements marked with
 * `data-reveal` get `data-revealed` when they enter the viewport; CSS handles
 * the animation (see globals.css). Content is never hidden without JS, and
 * reduced-motion users see everything immediately (CSS media query).
 */
export function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])'))
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.setAttribute('data-revealed', ''))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', '')
            io.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    nodes.forEach((n) => io.observe(n))

    // Elements added later (client components mounting) are picked up too.
    const mo = new MutationObserver(() => {
      document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])').forEach((n) => io.observe(n))
    })
    mo.observe(document.body, { childList: true, subtree: true })

    // Safety net: never leave content hidden if something goes wrong.
    const failsafe = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])').forEach((n) => {
        const r = n.getBoundingClientRect()
        if (r.top < window.innerHeight) n.setAttribute('data-revealed', '')
      })
    }, 2500)

    return () => {
      io.disconnect()
      mo.disconnect()
      window.clearTimeout(failsafe)
    }
  }, [pathname])

  return null
}
