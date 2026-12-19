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

### The motion layer (`src/components/fx`)

Loaded after the page is idle by `FxRoot`, so it never delays first paint. One engine (`engine.ts`) owns a single animation frame loop, pointer and scroll state (with velocity) and a small event bus (`press`, `hover`, `navigate`, `menu`, `key`, `success`). Everything below subscribes to it instead of adding its own listeners.

- **Smooth scroll:** Lenis, driven by the engine loop. Scrollable overlays carry `data-lenis-prevent`.
- **Liquid cursor** (`LiquidCursor.tsx`): a refracting glass lens on a spring that stretches with speed, grows over links and buttons, shows `data-cursor-label` text, and a dot at the exact pointer. Every click (and tap) drops a water ripple. Fine pointers only; fields keep the text cursor.
- **Fluid light** (`fluid.ts`, `FluidCanvas.tsx`): a WebGL2 stable-fluids simulation screen-blended over the page, stirred by the pointer, scrolling and clicks. Its brightness is capped so muted text stays above AA contrast. It fades out over the 3D hero (`data-fluid-off`) and sleeps after 9 seconds without input.
- **Data attributes** (`interactions.ts`), usable from server components: `data-magnetic` (jelly spring toward the pointer, with `data-magnetic-inner`), `data-tilt` (3D tilt with a moving glare; the element must be positioned), `data-skew` (leans with scroll velocity), `data-kinetic` (split headline letters lift and glow near the pointer; `="hero"` also scatters them as the hero scrolls away), `data-scramble` (decodes from random glyphs on view and hover; use the `Scramble` component, which adds a static copy for screen readers).
- **Kinetic type:** `kinetic()` in `components/motion/kinetic.tsx` splits text into `.kw` words and `.kc` letters; `SplitHeadline` and `PageHero` use it with the accessible name kept on the heading.
- **Liquid glass:** `.liquid-glass` (clear), `.liquid-glass-deep` (for panels with body text; darkens what shows through) and `.btn-ember` (molten primary buttons). The specular highlight follows the pointer (`--gx`, `--gy`). In Chromium browsers `attachPaneRefraction` (`glass.ts`) adds real refraction at the rim through an SVG displacement filter; Safari and Firefox get frosted glass. `prefers-reduced-transparency` makes glass opaque.
- **Header:** condenses into a floating glass pill once the page scrolls and turns light over `.theme-paper` sections. The menu opens as a circle of smoked glass from the Menu button; the services panel is a sheet of glass.
- **Sound** (`sound-store.ts`, `sound.ts`): synthesised with Web Audio, no audio files. Off by default, remembered per device, started only by a click or key press (the intro or the header toggle). Hovers tick in a pentatonic scale, clicks ring like glass, scrolling blows wind, navigation whooshes, and an ambient pad opens up as you scroll down.
- **Intro** (`Intro.tsx`): first visit per session on the homepage, decided before first paint by a head script; never for crawlers, automated browsers, reduced motion or `?gl=off`. `?intro=1` forces it.
- **Page transitions:** React `<ViewTransition>` in `(site)/template.tsx`; the next page opens as a lens from where the link was pressed.
- **Sections:** the scroll-driven marquee, the pinned glass service gallery (`ServiceGallery`, a native snap scroller on small screens and with reduced motion) and the footer wordmark whose letters swell near the pointer.
- **Altitude rail** (`ScrollRail.tsx`): page progress on the right edge on wide screens.

Reduced motion: no Lenis, cursor, fluid, rail, ripples, kinetic or magnetic effects; the menu fades; the gallery is a plain scroller. Sound still works if turned on.

## 3D

`src/components/three`: a procedural tower city (instanced floors, ray-marched sky and fog in GLSL, light motes) with three time-of-day atmospheres (dusk, dawn, night) and a blueprint mode. The summit is a liquid glass orb (analytic reflection and refraction with dispersion, thin-film iridescence, an ember core) that leans toward the pointer and wobbles when clicked. Clicking anywhere in the hero sends a shockwave through the sea and the floating slabs. Post-processing adds bloom, a little chromatic aberration, vignette and grain.

Quality tiers set floor count, ray-march steps, particle count, resolution and post-processing. While running, an adaptive ladder lowers resolution, then drops post-processing, then goes to a resolution floor before ever falling back to the poster. `?gl=high|medium|low|force|off` pins a tier for testing (and disables the ladder). `WorldPoster` is the designed fallback.

## Forms

`field-input` (underlined fields), `choice-input` (pill checkboxes and radios), visible labels, hints linked with `aria-describedby`, errors announced and linked with `aria-invalid`.
