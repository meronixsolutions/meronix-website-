# Meronix Solutions website

Static site: no build step, no dependencies. Open `index.html` through any web server.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page shells, one-off copy, metadata, the contact form markup |
| `css/site.css` | Design tokens (`:root`), type scale, colour rooms, every layout |
| `js/content.js` | All repeated content: capabilities, switchboard, process, studies, sectors, team, form options, config |
| `js/app.js` | Router, menu, intro, switchboard, process line, portfolio, form |

## Before launch

1. **Contact form.** Set `config.formEndpoint` in `js/content.js` to a URL that accepts a JSON `POST`
   (your own API, Formspree, Basin, a Make or Zapier webhook). The payload keys are
   `name, email, company, link, country, industry, problem, support[], more`.
   Until it is set, the form validates, builds the brief, and tells the visitor nothing was sent.
2. **Contact email.** Set `config.contactEmail` to show a fallback address on the contact page.
3. **Team.** Add people to `team` in `js/content.js`; the placeholder on the About page disappears.
4. **Domain metadata.** Add `og:url`, `og:image` and `<link rel="canonical">` in `index.html`.
5. **Logo.** The amber mark in the top bar is a redrawn interpretation. Swap the inline SVG
   (`.mark`) for the official file if you want an exact match.

## Adding a real case study

Copy an entry in `projects` (`js/content.js`) and set:

```js
kind: "Case study",
client: "Client name",                 // with permission
outcomes: ["Verified result", "..."],  // leave null to claim nothing
image: "assets/project.jpg"            // optional; the drawn plate is the fallback
```

It appears on the home page, the work index, and gets its own address: `#work-<id>`.

## Routes

`#home`, `#what-we-do`, `#approach`, `#work`, `#about`, `#contact`, `#work-<project id>`.
Titles and descriptions swap per route. For full search indexing on your own hosting,
split each `.page` block into its own HTML file (or pre-render) so every page has a real URL.

## Fonts

Anybody, Instrument Sans and Newsreader, all SIL Open Font License, loaded from Google Fonts.
