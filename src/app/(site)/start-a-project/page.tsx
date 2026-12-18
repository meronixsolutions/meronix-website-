import type { Metadata } from 'next'
import { challenges } from '@content/challenges'
import { industries } from '@content/industries'
import { ProjectBuilder } from '@/components/forms/ProjectBuilder'
import { PageHero } from '@/components/layout/PageHero'
import { Section } from '@/components/ui/Section'
import { getServices } from '@/server/repositories/content'

export const metadata: Metadata = {
  title: 'Start a Project: Build Your Brief',
  description: 'Build a project brief for Meronix Solutions in five short steps. See your brief take shape as you answer, then send it to our team.',
  alternates: { canonical: '/start-a-project' },
}

const list = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v.join(',') : (v ?? ''))
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12)

export default async function StartAProjectPage({ searchParams }: PageProps<'/start-a-project'>) {
  const sp = await searchParams
  const services = await getServices()
  const serviceSlugs = new Set(services.map((s) => s.slug))
  const challengeIds = new Set(challenges.map((c) => c.id))
  const industrySlug = typeof sp.industry === 'string' && industries.some((i) => i.slug === sp.industry) ? sp.industry : undefined

  return (
    <>
      <PageHero
        size="lg"
        crumbs={[{ name: 'Start a project', path: '/start-a-project' }]}
        eyebrow="Project inquiry builder"
        title={
          <>
            Draw up <span className="font-serif font-light text-accent-text italic">the blueprint.</span>
          </>
        }
        lead="Five short steps. Your brief takes shape beside the form as you answer, so you can see exactly what you are sending. It takes about four minutes."
      />
      <Section className="pt-16 md:pt-20">
        <div className="container-page">
          <ProjectBuilder
            services={services.map((s) => ({ value: s.slug, label: s.name }))}
            challenges={challenges.map((c) => ({ value: c.id, label: c.label }))}
            industries={industries.map((i) => ({ value: i.slug, label: i.name }))}
            initial={{
              services: list(sp.services).filter((s) => serviceSlugs.has(s)),
              challenges: list(sp.challenges).filter((c) => challengeIds.has(c)),
              industry: industrySlug,
            }}
          />
        </div>
      </Section>
    </>
  )
}
