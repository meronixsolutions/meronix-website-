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

// The motion layer (smooth scroll, liquid cursor, kinetic type, glass header, scroll rail) loads
// when motion is allowed. Scan the home page with it running, then again with the header
// condensed into its glass pill and the menu open.
test('no WCAG 2.2 A/AA violations on / with the motion layer running', async ({ page }) => {
  await page.goto('/?gl=off')
  await expect(page.locator('html')).toHaveClass(/lenis/, { timeout: 10_000 })
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
  let results = await new AxeBuilder({ page }).withTags(tags).analyze()
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`)).toEqual([])

  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('dialog', { name: 'Site menu' })).toBeVisible()
  await page.waitForTimeout(1200)
  results = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(tags).analyze()
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`)).toEqual([])
})

test('the sound toggle is a labelled, pressed-state button and sound stays off by default', async ({ page }) => {
  await page.goto('/?gl=off')
  const toggle = page.getByRole('button', { name: 'Sound' }).first()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
})
