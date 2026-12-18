import { Archivo, IBM_Plex_Mono, Newsreader } from 'next/font/google'

/**
 * Typography system (see docs/DESIGN-SYSTEM.md):
 * - Archivo (variable wght + wdth): display and UI. The width axis is the
 *   signature motion device: headlines literally expand as they "grow".
 * - Newsreader (variable opsz, italic): editorial voice, long-form reading.
 * - IBM Plex Mono: annotations, indices and coordinates.
 * All self-hosted at build time by next/font; no runtime requests to Google.
 */
export const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
})

export const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
  // Only the display face is preloaded; the serif and mono load in parallel without competing with first paint.
  preload: false,
})

export const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
  preload: false,
})
