import Link from 'next/link'
import type { CaseStudy } from '@/lib/content/schemas'
import { ArrowUpRight } from '@/components/ui/Icons'

export function DemoBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border border-dashed border-accent/80 px-2.5 py-1 font-mono text-[0.65rem] tracking-[0.12em] text-accent-text uppercase ${className}`}>
      Demonstration
    </span>
  )
}

export function CaseStudyCard({ study, index }: { study: CaseStudy; index: number }) {
  const accent = study.accent ?? '#ff5b1f'
  return (
    <article data-tilt="4" className="group relative flex flex-col overflow-hidden border border-line bg-canvas-raised">
      <div aria-hidden className="relative aspect-[16/11] overflow-hidden bg-void">
        <div
          className="absolute inset-0 transition-transform duration-[1.6s] ease-out-expo group-hover:scale-[1.05]"
          style={{ background: `radial-gradient(70% 60% at 70% 80%, ${accent}55, transparent 60%), radial-gradient(40% 40% at 30% 30%, ${accent}22, transparent 70%), #0b0912` }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(243,238,230,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(243,238,230,0.06)_1px,transparent_1px)] bg-[size:28px_28px]" />
        <span className="absolute top-5 left-5 font-display text-[5.5rem] leading-none font-semibold text-transparent [-webkit-text-stroke:1px_rgba(243,238,230,0.25)]">
          {String(index + 1).padStart(2, '0')}
        </span>
        {study.isDemo && <DemoBadge className="absolute top-5 right-5 bg-void/70" />}
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-8">
        <p className="label text-fg-subtle">{study.industry}</p>
        <h3 className="mt-3 font-display text-2xl font-medium tracking-tight">
          <Link href={`/work/${study.slug}`} className="after:absolute after:inset-0 group-hover:text-accent-text">
            {study.clientName}
          </Link>
        </h3>
        <p className="mt-3 flex-1 text-fg-muted">{study.summary}</p>
        <span className="mt-6 flex items-center gap-2 text-sm text-fg">
          {study.isDemo ? 'See the case-study template' : 'Read the case study'} <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </article>
  )
}
