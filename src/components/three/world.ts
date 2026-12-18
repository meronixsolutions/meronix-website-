/**
 * Pure, framework-free description of "The Ascent": a twisting stack of
 * floating slabs rising out of a mirror sea, ringed by a spiral stair, with
 * monoliths and a doorway frame standing in the water. Kept separate from
 * React/Three so the layout can be unit tested and reused (hero, explorer).
 */

export type QualityTier = 'high' | 'medium' | 'low'

export type TierSettings = {
  tier: QualityTier
  dpr: [number, number]
  floors: number
  steps: number
  motes: number
  octaves: number
  reflections: boolean
}

export const tiers: Record<QualityTier, TierSettings> = {
  high: { tier: 'high', dpr: [1, 1.75], floors: 26, steps: 72, motes: 900, octaves: 5, reflections: true },
  medium: { tier: 'medium', dpr: [1, 1.35], floors: 22, steps: 54, motes: 480, octaves: 4, reflections: true },
  low: { tier: 'low', dpr: [0.75, 1], floors: 16, steps: 34, motes: 160, octaves: 3, reflections: false },
}

export type Block = {
  kind: 'slab' | 'fin' | 'step' | 'monolith' | 'frame'
  /** Floor index used for stage banding (-1 for scenery). */
  floor: number
  position: [number, number, number]
  rotation: [number, number, number]
  size: [number, number, number]
  /** Where the block starts before assembling (scattered, drifting). */
  from: [number, number, number]
  fromRotation: [number, number, number]
  /** Assembly delay in seconds. */
  delay: number
}

export const FLOOR_SPACING = 0.62
export const BASE_Y = 0.9

/** Deterministic PRNG so the world is identical on every load (and in tests). */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function towerHeight(floors: number) {
  return BASE_Y + floors * FLOOR_SPACING
}

export function buildWorld(settings: Pick<TierSettings, 'floors' | 'steps'>, seed = 7): Block[] {
  const rand = mulberry32(seed)
  const blocks: Block[] = []
  const scatter = (p: [number, number, number], spread = 7): [number, number, number] => [
    p[0] + (rand() - 0.5) * spread * 2,
    p[1] + (rand() - 0.35) * spread * 1.6,
    p[2] + (rand() - 0.5) * spread * 2,
  ]
  const spin = (): [number, number, number] => [(rand() - 0.5) * 3, (rand() - 0.5) * 3, (rand() - 0.5) * 3]

  const { floors, steps } = settings
  for (let i = 0; i < floors; i++) {
    const y = BASE_Y + i * FLOOR_SPACING
    const twist = i * 0.115
    const taper = 1 - (i / floors) * 0.38
    const w = 3.5 * taper
    const d = 3.1 * taper
    // Every fifth floor cantilevers further out: an architectural "pause".
    const cantilever = i % 5 === 3 ? 1.32 : 1
    const position: [number, number, number] = [Math.sin(i * 0.37) * 0.12, y, Math.cos(i * 0.29) * 0.12]
    blocks.push({
      kind: 'slab',
      floor: i,
      position,
      rotation: [0, twist, 0],
      size: [w * cantilever, 0.15, d],
      from: scatter(position),
      fromRotation: spin(),
      delay: 0.15 + i * 0.055 + rand() * 0.15,
    })
    // Brise-soleil fins hanging under every third floor.
    if (i % 3 === 1) {
      const fins = 7
      for (let f = 0; f < fins; f++) {
        const fx = -w / 2 + (w / (fins - 1)) * f
        const local: [number, number] = [fx, d / 2 - 0.06]
        const cos = Math.cos(twist)
        const sin = Math.sin(twist)
        const px = position[0] + local[0] * cos + local[1] * sin
        const pz = position[2] - local[0] * sin + local[1] * cos
        const fp: [number, number, number] = [px, y - 0.27, pz]
        blocks.push({
          kind: 'fin',
          floor: i,
          position: fp,
          rotation: [0, twist, 0],
          size: [0.05, 0.4, 0.18],
          from: scatter(fp, 5),
          fromRotation: spin(),
          delay: 0.35 + i * 0.055 + rand() * 0.2,
        })
      }
    }
  }

  // Spiral stair climbing around the tower, each tread floating free.
  const topY = towerHeight(floors)
  for (let k = 0; k < steps; k++) {
    const a = k * 0.29 + 0.6
    const r = 2.75 + Math.sin(k * 0.21) * 0.12
    const y = 0.35 + (k / steps) * (topY - 0.2)
    const sp: [number, number, number] = [Math.cos(a) * r, y, Math.sin(a) * r]
    blocks.push({
      kind: 'step',
      floor: Math.min(floors - 1, Math.floor(((y - BASE_Y) / (topY - BASE_Y)) * floors)),
      position: sp,
      rotation: [0, -a, 0],
      size: [0.62, 0.05, 0.24],
      from: scatter(sp, 6),
      fromRotation: spin(),
      delay: 0.6 + k * 0.022 + rand() * 0.1,
    })
  }

  // Monoliths standing in the sea, half-submerged and tilted.
  const monoliths: Array<{ p: [number, number, number]; r: [number, number, number]; s: [number, number, number] }> = [
    { p: [-34, 2.4, -64], r: [0.08, 0.5, -0.1], s: [1.8, 7.2, 0.8] },
    { p: [13, 2.6, -24], r: [0.05, 0.2, 0.06], s: [2.4, 8.8, 1.1] },
    { p: [11, 0.7, -14], r: [-0.12, -0.4, 0.22], s: [3.6, 2.2, 1.2] },
    { p: [7.5, 0.25, 4.5], r: [0.3, 0.9, 0.1], s: [2.1, 1.1, 1.6] },
    { p: [22, 4, -40], r: [0, -0.3, 0], s: [3.2, 12, 1.4] },
  ]
  for (const m of monoliths) {
    blocks.push({ kind: 'monolith', floor: -1, position: m.p, rotation: m.r, size: m.s, from: [m.p[0], m.p[1] - 9, m.p[2]], fromRotation: m.r, delay: 0.2 + rand() * 0.6 })
  }

  // A free-standing doorway frame in the water: a threshold to cross.
  const door = { x: DOOR_LOCAL_X, z: DOOR_LOCAL_Z, w: 5.4, h: 9.2, t: 0.3, ry: 0.0 }
  const cos = Math.cos(door.ry)
  const sin = Math.sin(door.ry)
  const at = (lx: number, y: number): [number, number, number] => [door.x + lx * cos, y, door.z - lx * sin]
  const frameParts: Array<{ p: [number, number, number]; s: [number, number, number] }> = [
    { p: at(-door.w / 2, door.h / 2 - 0.2), s: [door.t, door.h, door.t] },
    { p: at(door.w / 2, door.h / 2 - 0.2), s: [door.t, door.h, door.t] },
    { p: at(0, door.h - 0.2), s: [door.w + door.t, door.t, door.t] },
  ]
  for (const f of frameParts) {
    blocks.push({ kind: 'frame', floor: -1, position: f.p, rotation: [0, door.ry, 0], size: f.s, from: [f.p[0], f.p[1] + 6, f.p[2]], fromRotation: spin(), delay: 1.2 + rand() * 0.3 })
  }

  return blocks
}

/** Floors belonging to each of the six framework stages (inclusive range). */
export function stageBands(floors: number): Array<[number, number]> {
  const per = floors / 6
  return Array.from({ length: 6 }, (_, k) => [Math.round(k * per), Math.round((k + 1) * per) - 1] as [number, number])
}

export function easeOutExpo(t: number) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export type Atmosphere = {
  zenith: string
  mid: string
  horizon: string
  glow: string
  sun: string
  cloud: string
  moon: string
  deep: string
  fog: string
  albedo: string
  edge: string
  stars: number
  sunElevation: number
}

/** Times of day for the world. Surreal palettes, not physically based. */
export const atmospheres: Record<'dusk' | 'dawn' | 'night', Atmosphere> = {
  dusk: {
    zenith: '#07061a',
    mid: '#24113c',
    horizon: '#ff5526',
    glow: '#ff7638',
    sun: '#fff0d6',
    cloud: '#2a1433',
    moon: '#c9b8ff',
    deep: '#06050c',
    fog: '#3a1b3a',
    albedo: '#2c2636',
    edge: '#ff6a2e',
    stars: 0.55,
    sunElevation: 0.035,
  },
  dawn: {
    zenith: '#1b2350',
    mid: '#7a5a9e',
    horizon: '#ffb7a0',
    glow: '#ffc49a',
    sun: '#fffaf0',
    cloud: '#5a3f6e',
    moon: '#f2e9ff',
    deep: '#120f22',
    fog: '#8a6a96',
    albedo: '#4a4258',
    edge: '#ff8a5c',
    stars: 0.12,
    sunElevation: 0.06,
  },
  night: {
    zenith: '#010107',
    mid: '#090b22',
    horizon: '#2b2160',
    glow: '#8f7dff',
    sun: '#e8e2ff',
    cloud: '#0a0a1e',
    moon: '#d8ceff',
    deep: '#020208',
    fog: '#0f0d26',
    albedo: '#1c1a2c',
    edge: '#b8a6ff',
    stars: 1.2,
    sunElevation: 0.02,
  },
}

/**
 * Hero framing per aspect ratio. The giant sun is always framed by the
 * doorway standing in the sea: the doorway's world x is placed on the sun's
 * line of sight, and the tower is positioned relative to it.
 */
export type HeroLayout = { dist: number; camY: number; lookY: number; lookX: number; sunX: number; towerX: number }

export const DOOR_LOCAL_X = -7.2
export const DOOR_LOCAL_Z = -6

export function heroLayout(aspect: number): HeroLayout {
  let dist: number, sunX: number, lookY: number, camY: number, lookFactor: number
  if (aspect >= 1.3) {
    dist = 37; sunX = 0.1; lookY = 7.4; camY = 2.1; lookFactor = 0.18
  } else if (aspect >= 0.9) {
    dist = 42; sunX = 0.03; lookY = 7.4; camY = 2.1; lookFactor = 0.18
  } else {
    // Portrait: a small tower on a wide horizon above the text, sea below it.
    dist = 110; sunX = -0.085; lookY = -13.6; camY = 3; lookFactor = 0
  }
  const towerX = (dist - DOOR_LOCAL_Z) * sunX - DOOR_LOCAL_X
  return { dist, camY, lookY, lookX: towerX * lookFactor, sunX, towerX }
}
