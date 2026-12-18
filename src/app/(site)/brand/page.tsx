import type { Metadata } from 'next'
import { LogoMark, Wordmark } from '@/components/brand/Logo'
import { PageHero } from '@/components/layout/PageHero'
import { Section } from '@/components/ui/Section'

export const metadata: Metadata = { title: 'Brand System (internal)', robots: { index: false, follow: false } }

const palette = [
  { name: 'Void', hex: '#07060b', use: 'Deepest background, the night sea' },
  { name: 'Ink', hex: '#0e0c14', use: 'Primary dark canvas' },
  { name: 'Night', hex: '#16131f', use: 'Raised surfaces' },
  { name: 'Bone', hex: '#f3eee6', use: 'Text on dark, light canvas' },
  { name: 'Paper', hex: '#efe9df', use: 'Editorial sections' },
  { name: 'Ember', hex: '#ff5b1f', use: 'The summit: actions and emphasis' },
  { name: 'Apricot', hex: '#ffae80', use: 'Horizon glow, secondary warmth' },
  { name: 'Lilac', hex: '#b8a6ff', use: 'Blueprint lines: strategy' },
]

/** Internal reference for the identity exploration. Not indexed. */
export default function BrandPage() {
  return (
    <>
      <PageHero
        size="lg"
        crumbs={[{ name: 'Brand system', path: '/brand' }]}
        eyebrow="Internal · identity exploration v1"
        title="The Ascent identity"
        lead="An editable starting point, not a final logo. The M climbs past itself and ends in an ember summit: the letterform is the growth curve. Edit src/components/brand/Logo.tsx and every placement updates."
      />
      <Section>
        <div className="container-page space-y-20">
          <div className="grid gap-px border border-line bg-line md:grid-cols-3">
            <div className="flex aspect-square items-center justify-center bg-ink">
              <LogoMark className="h-28 w-28 text-bone" title="Meronix mark on dark" />
            </div>
            <div className="theme-paper flex aspect-square items-center justify-center bg-paper">
              <LogoMark className="h-28 w-28 text-void" title="Meronix mark on light" />
            </div>
            <div className="flex aspect-square items-center justify-center bg-ink">
              <Wordmark className="scale-150" />
            </div>
          </div>
          <div>
            <h2 className="label text-fg-subtle">Palette</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {palette.map((c) => (
                <li key={c.name} className="border border-line">
                  <div className="h-28" style={{ background: c.hex }} />
                  <div className="p-4">
                    <p className="font-display text-lg font-medium">{c.name}</p>
                    <p className="font-mono text-xs text-fg-subtle">{c.hex}</p>
                    <p className="mt-2 text-sm text-fg-muted">{c.use}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <p className="label text-fg-subtle">Display · Archivo</p>
              <p className="mt-4 font-display text-5xl font-medium tracking-display">Growth</p>
              <p className="mt-2 text-sm text-fg-muted">Variable width is the signature: words widen as they grow.</p>
            </div>
            <div>
              <p className="label text-fg-subtle">Editorial · Newsreader italic</p>
              <p className="mt-4 font-serif text-5xl font-light italic">doesn’t happen</p>
              <p className="mt-2 text-sm text-fg-muted">The human voice inside the structure.</p>
            </div>
            <div>
              <p className="label text-fg-subtle">Technical · IBM Plex Mono</p>
              <p className="mt-4 font-mono text-2xl">01 — DISCOVER</p>
              <p className="mt-2 text-sm text-fg-muted">Labels, indices, coordinates.</p>
            </div>
          </div>
        </div>
      </Section>
    </>
  )
}
