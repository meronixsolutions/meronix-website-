# Testing

| Suite | Command | What it covers |
| --- | --- | --- |
| Types | `pnpm typecheck` | Generates route types, then `tsc --noEmit` in strict mode |
| Lint | `pnpm lint` | ESLint with Next.js, React Hooks (React Compiler rules) and TypeScript rules |
| Unit | `pnpm test` | Content integrity (7 services, valid schemas, demo work never verified), service and assessment scoring, time-zone conversion, validation, CSV safety, passwords, rate limiting, spam heuristics, the guided assistant, media sniffing |
| Database | `TEST_DATABASE_URL=… pnpm test:integration` | Inquiry storage, spam handling, Postgres rate limiting, newsletter double opt-in and signed unsubscribe, settings fallback |
| End to end | `pnpm build && pnpm test:e2e` | Desktop and mobile Chrome: axe-core WCAG 2.2 A/AA scans of 17 pages, keyboard skip link, 3D poster fallback, service pages, demo labelling and noindex, form errors, 404, assistant disclosure, security headers, admin protection, cross-site POST rejection |

`pnpm check` runs types, lint and unit tests together.

## Database tests

They need a **disposable** database whose name contains `test`; it is migrated and **truncated** on every run:

```bash
createdb -O meronix meronix_test
TEST_DATABASE_URL=postgresql://meronix:…@localhost:5432/meronix_test pnpm test:integration
```

## End-to-end tests

By default Playwright starts `pnpm start` on port 3100, so build first. Options:

- `PLAYWRIGHT_BASE_URL=https://preview.example.com pnpm test:e2e` tests a running server or a preview deployment.
- `PLAYWRIGHT_CHROME_PATH=/usr/bin/google-chrome` uses an installed Chrome instead of `pnpm exec playwright install chromium`.

Accessibility scans run with reduced motion and `?gl=off` so results are deterministic; they check the 2D poster rather than the WebGL canvas. One more scan runs the homepage with the motion layer on (smooth scroll, cursor, kinetic type, glass header) and again with the menu open, and a test checks that the sound toggle is a labelled button that starts off.

To look at the effects in a headless browser, use `?gl=high` (pins the 3D tier) and `?intro=1` (forces the intro, which automated browsers otherwise skip).

## Manual checks worth repeating before launch

- Submit each form on a phone and confirm the notification email arrives.
- Subscribe to the newsletter, confirm from the email, then use the unsubscribe link from the admin export.
- Keyboard-only pass through the header menu, the project builder and the assessment.
- Lighthouse (mobile) on the production domain. Measured locally on a production build: performance 83 to 87, accessibility 100, best practices 96 to 100. SEO scored 66 locally only because robots.txt deliberately blocks non-HTTPS hosts; that was the only failing SEO audit.
