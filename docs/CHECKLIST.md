# Launch checklist and known limitations

## Before launch (Meronix to do)

- [ ] Choose hosting and a managed Postgres; set the production environment variables ([DEPLOYMENT.md](DEPLOYMENT.md))
- [ ] Generate `AUTH_SECRET`; set `NEXT_PUBLIC_SITE_URL` to the `https://` domain
- [ ] Set up Resend with a verified domain; set `EMAIL_FROM` and `INQUIRY_NOTIFICATION_EMAIL`; send a test inquiry
- [ ] Run migrations, seed, and create the first owner account; change the temporary password
- [ ] Settings: public email, phone, WhatsApp, response-time note, social profiles
- [ ] Have the Privacy, Cookies and Terms pages reviewed and completed by a lawyer (legal entity, governing law, retention, processors)
- [ ] Replace demo case studies with real, client-approved work, or hide demo work in Settings
- [ ] Decide on the assistant: guided mode (free), or Claude with an Anthropic API key (choose the model for cost)
- [ ] Optional: Cloudflare Turnstile keys if spam appears
- [ ] Turn **Show placeholders** off once every placeholder is filled
- [ ] Final logo: replace the exploration mark in `src/components/brand/Logo.tsx` if a designer produces one
- [ ] Submit the sitemap to Google Search Console and Bing
- [ ] Run Lighthouse and the end-to-end suite against the production domain

The admin dashboard's **Launch readiness** panel checks most of these automatically.

## Delivered

- [x] 13-section homepage with procedural 3D world and fallback
- [x] About, Services index and 7 service pages, Approach (Growth Framework), Industries, Work, Insights (categories, search, RSS), Contact, Start a project, Growth assessment, 3D Experience, Privacy, Cookies, Terms, Brand, 404 and error pages
- [x] Interactive tools: growth assessment, growth journey, service explorer, industry atlas, framework explorer, project builder
- [x] Assistant: Claude when configured, otherwise a guided mode labelled "not AI"
- [x] Forms with validation, spam protection, rate limits, email notifications, region-aware budgets, phone formats and time zones
- [x] Admin/CMS with roles, audit log, media library, CSV exports
- [x] SEO: metadata, JSON-LD, sitemap, robots, RSS, Open Graph images, canonical URLs
- [x] Accessibility: automated WCAG 2.2 AA scans pass on 17 pages, plus the homepage with the motion layer running and the menu open; keyboard support, reduced motion
- [x] Motion layer: smooth scroll, liquid cursor and ripples, fluid light, kinetic type, liquid glass header and menu, intro, page transitions, opt-in sound, scroll-driven marquee, pinned service gallery, interactive footer
- [x] Tests: unit, database integration, end-to-end; typecheck and lint clean
- [x] Documentation

## Known limitations

- **AI assistant streaming is untested against the live API.** No API key was available during the build, so the Claude path was type-checked and reviewed but never called. Test it once a key is set.
- **Email delivery is untested against Resend.** Messages were verified in the development log only.
- **Legal pages are drafts** with labelled gaps; they are not legal advice.
- **Lighthouse performance** measured 83 to 87 on simulated mobile against a local production build before the motion layer, and 80 in one run after it (accessibility 100; total blocking time 310 ms is the main cost). Real scores depend on the host and CDN; the target of 90+ should be confirmed on the production domain, and the main lever is font weight (three self-hosted families).
- **CSP allows inline scripts** because pages are statically generated (see [SECURITY.md](SECURITY.md)).
- **English only.** Regions change currency, formats and time zones, not language.
- **Media is stored in Postgres** (5 MB per image). For heavy media use, move to object storage plus a CDN.
- **The logo is an exploration**, not a final official mark.
- **Real glass refraction is Chromium-only** (Chrome, Edge, Brave, Opera, Arc). Safari and Firefox show frosted glass instead, by design.
- **Sound is synthesised in the browser** and off until the visitor turns it on. It was checked for errors in automated tests, not listened to on every device.
- **Visual effects were tuned in a software-rendered browser.** Frame rate on real hardware was not measured; the 3D world adapts its quality automatically, but check the homepage on a mid-range laptop and phone before launch.
- **No CMS for page copy outside services, articles and case studies.** Homepage, About, Approach and Industries copy lives in `content/*.ts` and needs a code change (by design, to keep approved claims under review).
