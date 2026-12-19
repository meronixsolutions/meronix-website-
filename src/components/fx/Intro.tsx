'use client'

import { useEffect } from 'react'
import { cue, setSound } from './sound-store'

const LETTERS = 'MERONIX'.split('')

/**
 * First-visit intro on the homepage (once per browser session).
 *
 * A script in <head> decides before first paint whether to show it
 * (homepage, motion allowed, not a crawler), so it never flashes. The
 * count runs in CSS, so it plays even while the page is still hydrating;
 * the 3D world loads behind it. Clicking anywhere enters with sound,
 * any key or waiting enters quietly. It is decorative: hidden from
 * assistive technology, holds no focusable elements and never blocks
 * reading or keyboard use of the page beneath.
 */
export function Intro() {
  useEffect(() => {
    const html = document.documentElement
    if (html.dataset.intro !== 'in') return
    let finished = false
    const finish = (withSound: boolean) => {
      if (finished) return
      finished = true
      if (withSound) {
        setSound(true)
        window.setTimeout(() => cue('intro'), 60)
      }
      html.dataset.intro = 'out'
      try {
        sessionStorage.setItem('mx-intro', '1')
      } catch {
        /* storage unavailable: the intro may show again next visit */
      }
      window.setTimeout(() => {
        if (html.dataset.intro === 'out') delete html.dataset.intro
      }, 1250)
      cleanup()
    }
    const onPointer = () => finish(true)
    const onKey = () => finish(false)
    const timer = window.setTimeout(() => finish(false), 2700)
    window.addEventListener('pointerdown', onPointer, true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('wheel', onKey, { passive: true })
    function cleanup() {
      window.clearTimeout(timer)
      window.removeEventListener('pointerdown', onPointer, true)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('wheel', onKey)
    }
    return cleanup
  }, [])

  return (
    <div className="mx-intro" aria-hidden="true">
      <div className="mx-intro-sun" />
      <div className="mx-intro-inner container-page">
        <p className="label mx-intro-top">
          <span>Meronix Solutions</span>
          <span>Pune · India</span>
        </p>
        <p className="mx-intro-word">
          {LETTERS.map((l, i) => (
            <span key={i} style={{ ['--i' as string]: i }}>
              {l}
            </span>
          ))}
        </p>
        <div className="mx-intro-foot">
          <span className="mx-intro-count" />
          <span className="label mx-intro-hint">Click anywhere to enter with sound · or wait</span>
        </div>
        <div className="mx-intro-bar">
          <span />
        </div>
      </div>
    </div>
  )
}
