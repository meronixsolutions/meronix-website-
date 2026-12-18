import { describe, expect, it } from 'vitest'
import { questions, scoreAssessment } from '@content/assessment'
import { caseStudies } from '@content/case-studies'
import { challenges, scoreServices } from '@content/challenges'
import { services } from '@content/services'
import { defaultSettings } from '@/lib/content/default-settings'
import { readArticlesFromDisk } from '@/lib/content/articles-fs'
import { caseStudySchema, serviceSchema, siteSettingsSchema } from '@/lib/content/schemas'

describe('seed content', () => {
  it('has exactly the seven Meronix services, all valid', () => {
    expect(services.map((s) => s.slug)).toHaveLength(7)
    for (const s of services) expect(serviceSchema.safeParse(s).success, s.slug).toBe(true)
  })

  it('only relates services that exist', () => {
    const slugs = new Set(services.map((s) => s.slug))
    for (const s of services) for (const r of s.related) expect(slugs.has(r), `${s.slug} → ${r}`).toBe(true)
    for (const c of challenges) for (const s of c.services) expect(slugs.has(s.slug), `${c.id} → ${s.slug}`).toBe(true)
  })

  it('marks every seed case study as a demo with no verified outcomes or approved testimonials', () => {
    for (const c of caseStudies) {
      expect(caseStudySchema.safeParse(c).success, c.slug).toBe(true)
      expect(c.isDemo).toBe(true)
      expect(c.outcomes.every((o) => !o.verified)).toBe(true)
      expect(c.testimonial?.approved ?? false).toBe(false)
    }
  })

  it('has default settings that pass their own schema', () => {
    expect(siteSettingsSchema.safeParse(defaultSettings).success).toBe(true)
  })

  it('loads every Markdown article', () => {
    const articles = readArticlesFromDisk()
    expect(articles.length).toBeGreaterThanOrEqual(8)
    expect(new Set(articles.map((a) => a.slug)).size).toBe(articles.length)
  })
})

describe('scoreServices', () => {
  it('returns nothing for no challenges and ignores unknown ids', () => {
    expect(scoreServices([])).toEqual([])
    expect(scoreServices(['not-a-challenge'])).toEqual([])
  })

  it('adds weights across challenges and sorts by score', () => {
    const picked = challenges.slice(0, 3).map((c) => c.id)
    const result = scoreServices(picked)
    const expected = new Map<string, number>()
    for (const c of challenges.slice(0, 3)) for (const s of c.services) expected.set(s.slug, (expected.get(s.slug) ?? 0) + s.weight)
    expect(Object.fromEntries(result.map((r) => [r.slug, r.score]))).toEqual(Object.fromEntries(expected))
    for (let i = 1; i < result.length; i++) expect(result[i - 1]!.score).toBeGreaterThanOrEqual(result[i]!.score)
  })
})

describe('scoreAssessment', () => {
  const pick = (choose: (scores: number[]) => number) =>
    Object.fromEntries(
      questions.map((q) => {
        const scores = q.options.map((o) => o.score ?? 0)
        const target = choose(scores)
        return [q.id, q.options.find((o) => (o.score ?? 0) === target)!.value]
      }),
    )

  it('profiles the weakest answers as laying foundations with priorities and services', () => {
    const r = scoreAssessment(pick((s) => Math.min(...s)))
    expect(r.profile.name).toBe('Laying foundations')
    expect(r.answered).toBe(questions.length)
    expect(r.priorities.length).toBeGreaterThan(0)
    expect(r.priorities.length).toBeLessThanOrEqual(3)
    expect(r.services.length).toBeLessThanOrEqual(4)
  })

  it('profiles the strongest answers as ready to scale with no priorities', () => {
    const r = scoreAssessment(pick((s) => Math.max(...s)))
    expect(r.profile.name).toBe('Ready to scale')
    expect(r.priorities).toEqual([])
  })

  it('treats unanswered questions as zero without crashing', () => {
    const r = scoreAssessment({})
    expect(r.answered).toBe(0)
    expect(r.overall).toBe(0)
  })
})
