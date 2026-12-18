# Content guide

## Where content lives

- **With a database (normal):** edit in the admin at `/admin`. Changes go live immediately.
- **Seed files:** `content/*.ts` and `content/articles/*.md` are the starting content and the fallback when no database is configured. `pnpm db:seed` copies them into the database.
- **Approved facts:** `content/company.ts`. Only add facts Meronix has confirmed. The AI assistant may only state what is in this file and the service pages.

## Admin areas

| Area | Who | What |
| --- | --- | --- |
| Dashboard | all | Counts, latest leads, top pages, launch readiness |
| Inquiries | editors change, viewers read | Filter, search, update status and owner, add notes, export CSV; owners can delete permanently |
| Articles | editors | Markdown editor with preview, scheduling (a future publish date), categories, tags, cover image, SEO fields |
| Case studies | editors | Full story, deliverables, outcomes (with a verified flag), testimonial (hidden until marked approved), demo flag |
| Services | editors | Each service page as a validated JSON document; the address (slug) is fixed |
| Media | editors | Upload images (PNG, JPEG, WebP, GIF, AVIF, 5 MB), alt text required; copy the path into articles or case studies |
| Subscribers | all | Newsletter list; export of confirmed subscribers with personal unsubscribe links |
| Settings | owners | Contact details, social links, placeholders, demo work, assistant, announcement bar, navigation, SEO defaults |
| Users, Audit log | owners | Accounts and roles; history of every change |
| Account | all | Change your password |

## Placeholders

While **Settings → Show placeholders** is on, missing facts appear as labelled dashed boxes, for example "Contact email" or "Registered legal entity". They exist so nothing is invented. Fill in the facts, then turn placeholders off. Current placeholders include:

- Public email, phone, WhatsApp number, response time, social profiles (Settings)
- Legal entity, governing law, hosting and email providers, retention periods (Privacy, Cookies and Terms pages: `src/app/(site)/privacy`, `cookies`, `terms`; have a lawyer review them)

## Rules for claims

- Case studies: real work only with the client's written permission. Mark an outcome **verified** only when Meronix and the client have confirmed the figure. Untick **Demo project** only for real work.
- Testimonials: verbatim, attributed, and only with approval. Never paraphrase or compose one.
- No guarantees ("we will double your leads"), no fake urgency, no invented statistics.
- Articles: advice, not promises. Cite sources for any number.
