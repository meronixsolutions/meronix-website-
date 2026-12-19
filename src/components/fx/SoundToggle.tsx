'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import { getSoundEnabled, getSoundEnabledServer, initSound, setSound, subscribeSound } from './sound-store'

/** Sound on/off. Off by default; the choice is remembered on this device. */
export function SoundToggle({ className }: { className?: string }) {
  const on = useSyncExternalStore(subscribeSound, getSoundEnabled, getSoundEnabledServer)
  useEffect(() => initSound(), [])
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setSound(!on)}
      title={on ? 'Sound on' : 'Sound off'}
      data-magnetic="0.45"
      data-cursor-label={on ? 'Mute' : 'Sound'}
      className={cn('mx-sound liquid-glass group relative flex h-11 w-11 items-center justify-center rounded-full text-fg', className)}
    >
      <span className="sr-only">Sound</span>
      <span aria-hidden data-on={on} className="mx-eq" data-magnetic-inner>
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </button>
  )
}
