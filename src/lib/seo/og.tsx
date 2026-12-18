import { ImageResponse } from 'next/og'

export const ogSize = { width: 1200, height: 630 }

/**
 * Social preview card in the "Ascent" language: a void background, an ember
 * horizon and a stack of floors climbing to the right. Pure shapes, so it
 * renders without loading fonts or images.
 */
export function ogImage({ eyebrow, title, footer = 'meronix solutions · pune, india' }: { eyebrow: string; title: string; footer?: string }) {
  const floors = [0.34, 0.46, 0.58, 0.7, 0.82, 0.94]
  const size = title.length > 70 ? 54 : title.length > 40 ? 64 : 76
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: 'radial-gradient(120% 90% at 85% 110%, #ff5b1f 0%, #6b1f0a 28%, #16131f 58%, #07060b 100%)', color: '#f3eee6', position: 'relative' }}>
        <div style={{ position: 'absolute', right: 72, bottom: 120, display: 'flex', flexDirection: 'column-reverse', alignItems: 'flex-end', gap: 14 }}>
          {floors.map((w, i) => (
            <div key={i} style={{ width: 360 * w, height: 10, borderRadius: 2, background: i === floors.length - 1 ? '#ffae80' : `rgba(243, 238, 230, ${0.12 + i * 0.06})` }} />
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 24, letterSpacing: 6, textTransform: 'uppercase', color: '#ffae80' }}>
          <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'flex-end', gap: 5 }}>
            <div style={{ width: 9, height: 26, background: '#f3eee6' }} />
            <div style={{ width: 9, height: 36, background: '#f3eee6' }} />
            <div style={{ width: 9, height: 44, background: '#ff5b1f' }} />
          </div>
          {eyebrow}
        </div>
        <div style={{ display: 'flex', maxWidth: 820, fontSize: size, lineHeight: 1.05, letterSpacing: -2, fontWeight: 600 }}>{title}</div>
        <div style={{ display: 'flex', fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(243,238,230,0.6)' }}>{footer}</div>
      </div>
    ),
    ogSize,
  )
}
