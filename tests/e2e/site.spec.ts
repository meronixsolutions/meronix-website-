import { expect, test } from '@playwright/test'

test('home renders the philosophy and tagline, with one h1', async ({ page }) => {
  await page.goto('/?gl=off')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.getByText(/one call away from a solution/i).first()).toBeVisible()
})

test('skip link moves focus to the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard test')
  await page.goto('/about')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('3D falls back to the poster when WebGL is off', async ({ page }) => {
  await page.goto('/?gl=off')
  await expect(page.locator('[data-world-state]').first()).toHaveAttribute('data-world-state', /poster|fallback/)
})

test('every service page is reachable from the services index', async ({ page }) => {
  await page.goto('/services')
  const links = await page.locator('main a[href^="/services/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))])
  expect(links.length).toBeGreaterThanOrEqual(7)
  for (const href of links.slice(0, 7)) {
    const res = await page.request.get(href!)
    expect(res.status(), href!).toBe(200)
  }
})

test('demo case studies are labelled and not indexed', async ({ page }) => {
  await page.goto('/work')
  const first = page.locator('main a[href^="/work/"]').first()
  test.skip((await first.count()) === 0, 'demo work hidden in settings')
  await first.click()
  await expect(page.getByText(/demo/i).first()).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
})

test('contact form shows accessible errors instead of submitting empty', async ({ page }) => {
  await page.goto('/contact?mode=message')
  await page.locator('main form button[type="submit"]').first().click()
  await expect(page.locator('main [aria-invalid="true"]').first()).toBeVisible()
})

test('unknown pages return 404 with a way back', async ({ page }) => {
  const res = await page.goto('/this-page-does-not-exist')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('link', { name: /home/i }).first()).toBeVisible()
})

test('the assistant says what it is', async ({ page, request }) => {
  const mode = await (await request.get('/api/assistant')).json()
  await page.goto('/about')
  await page.getByRole('button', { name: /ask meronix/i }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText(mode.mode === 'ai' ? /AI assistant/i : /not AI/i).first()).toBeVisible()
})

test('security headers are set', async ({ request }) => {
  const res = await request.get('/')
  const h = res.headers()
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(h['x-content-type-options']).toBe('nosniff')
  expect(h['referrer-policy']).toBeTruthy()
})

test('the admin requires sign-in', async ({ page, request }) => {
  await page.goto('/admin/inquiries')
  await expect(page).toHaveURL(/\/admin\/login/)
  expect((await request.get('/admin/inquiries/export', { maxRedirects: 0 })).status()).toBeGreaterThanOrEqual(300)
})

test('APIs reject cross-site form posts', async ({ request }) => {
  const res = await request.post('/api/inquiries', { headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, data: {} })
  expect(res.status()).toBe(403)
})
