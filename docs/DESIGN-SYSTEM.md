# Design system: "The Ascent"

The visual idea is a climb. Every page is a floor in a tower that rises from foundations to a summit; the 3D hero is that tower as an impossible, glowing city at dusk. Growth is shown as altitude, never as invented numbers.

## Colour

Defined as CSS variables in `src/app/globals.css` and exposed to Tailwind 4 through `@theme`.

| Token | Hex | Use |
| --- | --- | --- |
| void | `#07060b` | Deepest background |
| ink | `#0e0c14` | Default dark surface |
| night | `#16131f` | Raised dark surface |
| dusk | `#221c30` | Gradients, 3D sky |
| bone | `#f3eee6` | Text on dark |
| paper / paper-deep | `#efe9df` / `#e4dccf` | Light "paper" sections |
| ash / smoke | `#b4ada6` / `#8f8984` | Muted and subtle text on dark |
| ember | `#ff5b1f` | The accent: calls to action, the summit |
| ember-deep | `#c63b0c` | Accent on paper |
| apricot | `#ffae80` | Accent text, highlights |
| lilac / violet | `#b8a6ff` / `#3a2357` | Night atmosphere, secondary highlights |

Sections switch theme with `.theme-paper` and `.theme-night`; components use semantic tokens (`canvas`, `canvas-raised`, `fg`, `fg-muted`, `fg-subtle`, `line`, `accent`, `accent-fg`, `accent-text`), so they work on either. All text pairs meet WCAG AA; the automated suite checks it on 17 pages.

## Type

- **Archivo** (variable weight and width): display and interface. The width axis is a motion device: headlines widen as they grow (`font-wdth-*` utility).
- **Newsreader** italic: the editorial voice, leads and article bodies.
- **IBM Plex Mono**: labels, indices, coordinates (`label` utility, uppercase, tracked).
- Scale: `text-display-xl/lg/md/sm`, `text-lead`, plus Tailwind sizes. All fonts are self-hosted by `next/font`; only Archivo is preloaded.

## Layout

`container-page` sets page gutters and the max width. Sections alternate dark and paper to read like floors. Hairlines (`hairline`, `border-line`) replace boxes wherever possible.

## Motion

- Entrance: `hero-line` (masked line rise), `hero-drift`, `hero-fade`, `page-enter`, and `data-reveal` for scroll reveals (`RevealObserver`).
- Drawing: `draw-line` and `draw-fade` for SVG diagrams.
- Interactive pieces use `motion` (Framer Motion's successor).
- `prefers-reduced-motion` turns animations off globally and freezes the 3D world on a still frame. Content is never hidden behind an animation that needs JavaScript.

## 3D

`src/components/three`: a procedural tower city (instanced floors, ray-marched sky and fog in GLSL, light motes) with three time-of-day atmospheres (dusk, dawn, night) and a blueprint mode. Quality tiers set floor count, ray-march steps, particle count and resolution. `WorldPoster` is the designed fallback.

## Forms

`field-input` (underlined fields), `choice-input` (pill checkboxes and radios), visible labels, hints linked with `aria-describedby`, errors announced and linked with `aria-invalid`.
