/**
 * Liquid glass: refraction maps and SVG filters.
 *
 * Real refraction on the web uses `backdrop-filter: url(#svg-filter)` with
 * an feDisplacementMap, which only Chromium browsers (Chrome, Edge, Brave,
 * Opera, Arc) render today. Everywhere else the same elements fall back to
 * frosted glass (blur + saturation + rim light) defined in globals.css.
 *
 * Maps encode a per-pixel offset: red = x, green = y, 128 = no offset.
 * feDisplacementMap moves each output pixel to sample the backdrop at
 * p + scale * (map - 0.5), so pointing the offset toward the centre of a
 * shape magnifies, and a steep offset near the rim bends the content at the
 * edge the way thick glass does.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

let supportCache: boolean | null = null

/** True only where backdrop-filter accepts SVG filter references (Chromium). */
export function supportsRefraction(): boolean {
  if (supportCache !== null) return supportCache
  if (typeof window === 'undefined') return false
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands
  const chromium = Boolean(brands?.some((b) => /Chromium|Google Chrome|Microsoft Edge/i.test(b.brand)))
  const reduceTransparency = window.matchMedia('(prefers-reduced-transparency: reduce)').matches
  supportCache = chromium && !reduceTransparency && CSS.supports('backdrop-filter', 'url(#x)')
  return supportCache
}

function encode(v: number) {
  return Math.max(0, Math.min(255, Math.round(128 + v * 127)))
}

function smoothstep(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function canvasMap(w: number, h: number, fill: (x: number, y: number) => [number, number]) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return ''
  const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [dx, dy] = fill(x + 0.5, y + 0.5)
      const i = (y * w + x) * 4
      img.data[i] = encode(dx)
      img.data[i + 1] = encode(dy)
      img.data[i + 2] = 128
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return c.toDataURL('image/png')
}

/**
 * Round lens: gentle magnification in the middle, strong inward bend at the
 * rim. Values are normalised to [-1, 1]; the filter scale turns them into px.
 */
export function lensMap(size: number) {
  const r0 = size / 2
  return canvasMap(size, size, (x, y) => {
    const px = (x - r0) / r0
    const py = (y - r0) / r0
    const r = Math.hypot(px, py)
    if (r >= 1 || r === 0) return [0, 0]
    const bend = 0.16 * r + 0.84 * Math.pow(smoothstep(0.5, 1, r), 2.2)
    return [(-px / r) * bend, (-py / r) * bend]
  })
}

/** A travelling wave packet around 62% of the radius: a water ripple. */
export function rippleMap(size: number) {
  const r0 = size / 2
  return canvasMap(size, size, (x, y) => {
    const px = (x - r0) / r0
    const py = (y - r0) / r0
    const r = Math.hypot(px, py)
    if (r >= 1 || r === 0) return [0, 0]
    const u = (r - 0.62) / 0.16
    const w = Math.sin(u * Math.PI) * Math.exp(-u * u) * smoothstep(1, 0.86, r)
    return [(px / r) * w, (py / r) * w]
  })
}

/**
 * Rounded-rectangle glass pane: flat in the middle, a convex bezel around
 * the edge that pulls the backdrop inward (the "liquid glass" rim).
 */
export function paneMap(w: number, h: number, radius: number, bezel: number) {
  const hx = w / 2
  const hy = h / 2
  const rad = Math.min(radius, hx, hy)
  return canvasMap(w, h, (x, y) => {
    const px = x - hx
    const py = y - hy
    const qx = Math.abs(px) - (hx - rad)
    const qy = Math.abs(py) - (hy - rad)
    const ox = Math.max(qx, 0)
    const oy = Math.max(qy, 0)
    const dist = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - rad // < 0 inside
    const inside = -dist
    if (inside <= 0 || inside >= bezel) return [0, 0]
    let nx: number, ny: number
    if (qx > 0 && qy > 0) {
      const l = Math.hypot(qx, qy) || 1
      nx = (qx / l) * Math.sign(px)
      ny = (qy / l) * Math.sign(py)
    } else if (qx > qy) {
      nx = Math.sign(px)
      ny = 0
    } else {
      nx = 0
      ny = Math.sign(py)
    }
    const t = 1 - inside / bezel
    const bend = Math.pow(t, 2.4)
    return [-nx * bend, -ny * bend]
  })
}

let defs: SVGSVGElement | null = null

function getDefs() {
  if (defs && document.body.contains(defs)) return defs
  defs = document.createElementNS(SVG_NS, 'svg')
  defs.setAttribute('aria-hidden', 'true')
  defs.setAttribute('width', '0')
  defs.setAttribute('height', '0')
  defs.style.position = 'absolute'
  defs.style.pointerEvents = 'none'
  defs.appendChild(document.createElementNS(SVG_NS, 'defs'))
  document.body.appendChild(defs)
  return defs
}

/**
 * Builds (or rebuilds) a refraction filter in a hidden SVG and returns its
 * id. With `dispersion`, red, green and blue bend by slightly different
 * amounts, which splits colour at the rim like real glass.
 */
export function upsertRefractionFilter(id: string, map: string, width: number, height: number, scale: number, dispersion = 0) {
  const root = getDefs().firstChild as SVGDefsElement
  root.querySelector(`#${id}`)?.remove()
  const f = document.createElementNS(SVG_NS, 'filter')
  f.setAttribute('id', id)
  f.setAttribute('x', '0')
  f.setAttribute('y', '0')
  f.setAttribute('width', String(width))
  f.setAttribute('height', String(height))
  f.setAttribute('filterUnits', 'userSpaceOnUse')
  f.setAttribute('primitiveUnits', 'userSpaceOnUse')
  f.setAttribute('color-interpolation-filters', 'sRGB')

  const img = document.createElementNS(SVG_NS, 'feImage')
  img.setAttribute('href', map)
  img.setAttribute('x', '0')
  img.setAttribute('y', '0')
  img.setAttribute('width', String(width))
  img.setAttribute('height', String(height))
  img.setAttribute('preserveAspectRatio', 'none')
  img.setAttribute('result', 'map')
  f.appendChild(img)

  const displace = (s: number, result: string) => {
    const d = document.createElementNS(SVG_NS, 'feDisplacementMap')
    d.setAttribute('in', 'SourceGraphic')
    d.setAttribute('in2', 'map')
    d.setAttribute('scale', String(s))
    d.setAttribute('xChannelSelector', 'R')
    d.setAttribute('yChannelSelector', 'G')
    d.setAttribute('result', result)
    f.appendChild(d)
  }

  if (dispersion > 0) {
    const channels: Array<[string, number, string]> = [
      ['r', scale * (1 + dispersion), '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['g', scale, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['b', scale * (1 - dispersion), '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'],
    ]
    for (const [c, s, matrix] of channels) {
      displace(s, `d${c}`)
      const m = document.createElementNS(SVG_NS, 'feColorMatrix')
      m.setAttribute('in', `d${c}`)
      m.setAttribute('type', 'matrix')
      m.setAttribute('values', matrix)
      m.setAttribute('result', c)
      f.appendChild(m)
    }
    const b1 = document.createElementNS(SVG_NS, 'feBlend')
    b1.setAttribute('in', 'r')
    b1.setAttribute('in2', 'g')
    b1.setAttribute('mode', 'screen')
    b1.setAttribute('result', 'rg')
    f.appendChild(b1)
    const b2 = document.createElementNS(SVG_NS, 'feBlend')
    b2.setAttribute('in', 'rg')
    b2.setAttribute('in2', 'b')
    b2.setAttribute('mode', 'screen')
    f.appendChild(b2)
  } else {
    displace(scale, 'out')
  }

  root.appendChild(f)
  return id
}

/**
 * Gives an element a refracting rim sized to its own box, kept in sync as it
 * resizes. `extra` is appended to the backdrop-filter (e.g. blur, saturate).
 * No-op outside Chromium. Returns a cleanup function.
 */
export function attachPaneRefraction(el: HTMLElement, { bezel = 18, strength = 1, extra = 'blur(6px) saturate(1.7)' }: { bezel?: number; strength?: number; extra?: string } = {}) {
  if (!supportsRefraction()) return () => undefined
  const id = `mx-pane-${Math.random().toString(36).slice(2, 9)}`
  let lastKey = ''
  let timer = 0
  const measure = () => {
    const rect = el.getBoundingClientRect()
    const w = Math.round(rect.width)
    const h = Math.round(rect.height)
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2)
    return { w, h, radius, key: `${w}x${h}x${radius}` }
  }
  const build = () => {
    const { w, h, radius, key } = measure()
    if (w < 8 || h < 8) return
    if (key !== lastKey) {
      lastKey = key
      const b = Math.min(bezel, h / 2 - 1, w / 2 - 1)
      upsertRefractionFilter(id, paneMap(w, h, radius, b), w, h, b * 1.6 * strength, 0.06)
    }
    // Blur first, then bend: the rim refracts an already softened backdrop.
    el.style.backdropFilter = `${extra} url(#${id})`
  }
  // Building a map costs a few milliseconds, so while the element is
  // resizing (e.g. the header morphing into its pill) it stays frosted and
  // the rim is rebuilt once the size settles.
  const ro = new ResizeObserver(() => {
    if (measure().key === lastKey) return
    window.clearTimeout(timer)
    el.style.backdropFilter = extra
    timer = window.setTimeout(build, 140)
  })
  ro.observe(el)
  build()
  return () => {
    window.clearTimeout(timer)
    ro.disconnect()
    el.style.backdropFilter = ''
    getDefs().querySelector(`#${id}`)?.remove()
  }
}
