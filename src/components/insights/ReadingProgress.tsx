'use client'

import { motion, useScroll, useSpring } from 'motion/react'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'

/** A thin ember line along the top edge that fills as the article is read. Decorative. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll()
  const reduce = usePrefersReducedMotion()
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 })
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-accent" style={{ scaleX: reduce ? scrollYProgress : smooth }} />
}
