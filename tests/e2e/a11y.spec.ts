import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = ['/', '/about', '/services', '/services/branding', '/approach', '/industries', '/work', '/insights', '/contact', '/start-a-project', '/growth-assessment', '/privacy', '/insights/customer-research-small-budget', '/work/demo-b2b-pipeline-programme', '/experience', '/admin/login', '/does-not-exist']

for (const path of pages) {
  test(`no WCAG 2.2 A/AA violations on ${path}`, async ({ page }) => {
    // Reduced motion and no WebGL keep the scan deterministic; the poster fallback is what is checked.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`${path}${path.includes('?') ? '&' : '?'}gl=off`)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`)).toEqual([])
  })
}
