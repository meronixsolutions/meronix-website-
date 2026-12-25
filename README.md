# Meronix Solutions website (live)

The live site at https://meronixsolutions.com. Cloudflare publishes the `site/` folder of this
branch, `live-site`, each time it changes. No build step, no dependencies.

| File | What it holds |
| --- | --- |
| `site/index.html` | The six pages, one-off copy, metadata, contact form markup |
| `site/privacy.html` | Privacy page |
| `site/css/site.css` | Design tokens (`:root`), type scale, colour rooms, every layout |
| `site/js/content.js` | Repeated content, contact details, form connection |
| `site/js/app.js` | Menu, page switching, intro, switchboard, process line, portfolio, form |
| `wrangler.jsonc` | Tells Cloudflare which folder to publish |

## Common edits

- **Phone numbers, email:** `config` in `site/js/content.js`, and the footer of `site/privacy.html`.
- **Team:** add people to `team` in `site/js/content.js` and the profiles appear on the About page.
- **A real case study:** copy an entry in `projects` in `site/js/content.js`, set `kind: "Case study"`,
  `client` (with permission) and `outcomes` (verified results only).

## Contact form

The form posts to a Google Apps Script in the Meronix Google account. It saves each enquiry to a
Google Sheet and emails it. `config.formEndpoint` in `site/js/content.js` holds its address.

## Other branches

- `reference-static-site`: the original version of this site, unchanged.
- `main`: a separate, larger Next.js site. It is not the live site.
