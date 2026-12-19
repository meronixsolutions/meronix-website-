import { tiers, type TierSettings } from './world'

export type CapabilityResult = { kind: 'webgl'; settings: TierSettings; reason: string } | { kind: 'poster'; reason: string }

type NavigatorWithHints = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean; effectiveType?: string }
}

/**
 * Decide whether (and how richly) to render the 3D world on this device.
 * Conservative by design: the poster is beautiful too, and content never
 * depends on WebGL. `?gl=force|high|medium|low|off` overrides for testing.
 */
export function detectCapability(): CapabilityResult {
  if (typeof window === 'undefined') return { kind: 'poster', reason: 'server' }
  const nav = navigator as NavigatorWithHints
  const override = new URLSearchParams(window.location.search).get('gl')
  if (override === 'off') return { kind: 'poster', reason: 'override' }

  if (override !== 'force' && !['high', 'medium', 'low'].includes(override ?? '')) {
    if (nav.connection?.saveData) return { kind: 'poster', reason: 'save-data' }
    if (nav.connection?.effectiveType && /(^|-)2g$/.test(nav.connection.effectiveType)) return { kind: 'poster', reason: 'slow-network' }
  }

  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null
  const canvas = document.createElement('canvas')
  try {
    gl = (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ?? (canvas.getContext('webgl') as WebGLRenderingContext | null)
  } catch {
    gl = null
  }
  if (!gl) return { kind: 'poster', reason: 'no-webgl' }

  let renderer = ''
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
  } catch {
    renderer = ''
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext()

  if (override === 'high' || override === 'medium' || override === 'low') return { kind: 'webgl', settings: tiers[override], reason: 'override' }
  if (override === 'force') return { kind: 'webgl', settings: tiers.medium, reason: 'override' }

  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return { kind: 'poster', reason: 'software-renderer' }

  const memory = nav.deviceMemory ?? 8
  const cores = nav.hardwareConcurrency ?? 8
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const small = Math.min(window.innerWidth, window.innerHeight) < 600

  if (memory <= 2 || cores <= 2) return { kind: 'webgl', settings: tiers.low, reason: 'constrained-device' }
  if (coarse && small) return { kind: 'webgl', settings: tiers.low, reason: 'phone' }
  if (coarse || memory <= 4 || cores <= 4 || /mali|adreno [1-5]|powervr|intel.*(hd|uhd)/i.test(renderer)) return { kind: 'webgl', settings: tiers.medium, reason: 'mid-range' }
  return { kind: 'webgl', settings: tiers.high, reason: 'capable' }
}

let cached: CapabilityResult | null = null

/** detectCapability, run once per page load (it creates and drops a probe WebGL context). */
export function getCapability(): CapabilityResult {
  cached ??= detectCapability()
  return cached
}
