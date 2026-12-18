'use client'
/* eslint-disable react-hooks/immutability -- three.js uniforms and buffers are mutable GPU state, updated every frame inside useFrame (the standard react-three-fiber pattern). They never feed React rendering. */

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import {
  motesFragment,
  motesVertex,
  seaFragment,
  seaVertex,
  skyFragment,
  skyVertex,
  slabFragment,
  slabVertex,
} from './shaders'
import {
  atmospheres,
  BASE_Y,
  buildWorld,
  easeOutExpo,
  FLOOR_SPACING,
  heroLayout,
  stageBands,
  towerHeight,
  type Atmosphere,
  type Block,
  type TierSettings,
} from './world'

export type TimeOfDay = keyof typeof atmospheres

export type WorldInputs = {
  /** 0..1 progress of the hero ascent (scroll). */
  scroll: RefObject<number>
  /** Pointer in normalised device coords (-1..1). */
  pointer: RefObject<{ x: number; y: number }>
  /** Explorer orbit (explore mode only). */
  orbit?: RefObject<{ yaw: number; pitch: number; distance: number; interacting: boolean }>
}

export type GrowthWorldProps = {
  settings: TierSettings
  inputs: WorldInputs
  mode: 'hero' | 'explore'
  stage?: number | null
  blueprint?: boolean
  timeOfDay?: TimeOfDay
  reducedMotion?: boolean
  active?: boolean
  onReady?: () => void
  onContextLost?: () => void
  onPerformanceDrop?: () => void
}

/* ------------------------------------------------------------------------ */
/* Shared uniforms: one object drives sky, sea and structure so the light    */
/* is always coherent, and time-of-day changes cross-fade everywhere.        */
/* ------------------------------------------------------------------------ */

function createUniforms(atmo: Atmosphere) {
  const c = (hex: string) => new THREE.Color(hex)
  return {
    uTime: { value: 0 },
    uSunDir: { value: sunDirection(atmo.sunElevation, 0.1) },
    uMoonDir: { value: new THREE.Vector3(-0.62, 0.5, -0.6).normalize() },
    uZenith: { value: c(atmo.zenith) },
    uMid: { value: c(atmo.mid) },
    uHorizon: { value: c(atmo.horizon) },
    uGlow: { value: c(atmo.glow) },
    uSunColor: { value: c(atmo.sun) },
    uCloudColor: { value: c(atmo.cloud) },
    uMoonColor: { value: c(atmo.moon) },
    uStars: { value: atmo.stars },
    uSunSize: { value: 0.085 },
    uDeep: { value: c(atmo.deep) },
    uOpacity: { value: 0.86 },
    uFogColor: { value: c(atmo.fog) },
    uFogDensity: { value: 0.0185 },
    uAlbedo: { value: c(atmo.albedo) },
    uEdgeColor: { value: c(atmo.edge) },
    uEdge: { value: 0.22 },
    uBlueprint: { value: 0 },
    uBand: { value: new THREE.Vector2(-10, -10) },
    uBandMix: { value: 0 },
    uMirror: { value: 0 },
  }
}
type Uniforms = ReturnType<typeof createUniforms>

function sunDirection(elevation: number, x = 0.1) {
  return new THREE.Vector3(x, elevation, -1).normalize()
}

const colorKeys = ['uZenith', 'uMid', 'uHorizon', 'uGlow', 'uSunColor', 'uCloudColor', 'uMoonColor', 'uDeep', 'uFogColor', 'uAlbedo', 'uEdgeColor'] as const
const atmoMap: Record<(typeof colorKeys)[number], keyof Atmosphere> = {
  uZenith: 'zenith',
  uMid: 'mid',
  uHorizon: 'horizon',
  uGlow: 'glow',
  uSunColor: 'sun',
  uCloudColor: 'cloud',
  uMoonColor: 'moon',
  uDeep: 'deep',
  uFogColor: 'fog',
  uAlbedo: 'albedo',
  uEdgeColor: 'edge',
}

/* --------------------------------- Sky ---------------------------------- */

function Sky({ uniforms, octaves }: { uniforms: Uniforms; octaves: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        side: THREE.BackSide,
        depthWrite: false,
        defines: { OCTAVES: octaves },
      }),
    [uniforms, octaves],
  )
  const geometry = useMemo(() => new THREE.SphereGeometry(450, 48, 24), [])
  useEffect(
    () => () => {
      material.dispose()
      geometry.dispose()
    },
    [material, geometry],
  )
  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={-10} dispose={null} />
}

/* --------------------------------- Sea ---------------------------------- */

function Sea({ uniforms, octaves }: { uniforms: Uniforms; octaves: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: seaVertex,
        fragmentShader: seaFragment,
        transparent: true,
        defines: { OCTAVES: Math.max(2, octaves - 2) },
      }),
    [uniforms, octaves],
  )
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(900, 900, 1, 1)
    g.rotateX(-Math.PI / 2)
    return g
  }, [])
  useEffect(
    () => () => {
      material.dispose()
      geometry.dispose()
    },
    [material, geometry],
  )
  return <mesh geometry={geometry} material={material} renderOrder={5} dispose={null} />
}

/* ------------------------------ Structure ------------------------------- */

const tmpObj = new THREE.Object3D()
const tmpEuler = new THREE.Euler()
const qFrom = new THREE.Quaternion()
const qTo = new THREE.Quaternion()

function Structure({
  uniforms,
  blocks,
  reflections,
  reducedMotion,
  mode,
}: {
  uniforms: Uniforms
  blocks: Block[]
  reflections: boolean
  reducedMotion: boolean
  mode: 'hero' | 'explore'
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const mirrorRef = useRef<THREE.InstancedMesh>(null)
  const start = useRef<number | null>(null)
  const settled = useRef(false)

  const { geometry, revealAttr } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1)
    const n = blocks.length
    const size = new Float32Array(n * 3)
    const reveal = new Float32Array(n)
    const floor = new Float32Array(n)
    blocks.forEach((b, i) => {
      size.set(b.size, i * 3)
      reveal[i] = reducedMotion ? 1 : 0
      floor[i] = b.floor
    })
    g.setAttribute('aSize', new THREE.InstancedBufferAttribute(size, 3))
    const revealAttr = new THREE.InstancedBufferAttribute(reveal, 1)
    revealAttr.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('aReveal', revealAttr)
    g.setAttribute('aFloor', new THREE.InstancedBufferAttribute(floor, 1))
    return { geometry: g, revealAttr }
  }, [blocks, reducedMotion])

  const [material, mirrorMaterial] = useMemo(() => {
    const make = (mirror: number) =>
      new THREE.ShaderMaterial({
        uniforms: { ...uniforms, uMirror: { value: mirror } },
        vertexShader: slabVertex,
        fragmentShader: slabFragment,
      })
    return [make(0), make(1)]
  }, [uniforms])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
      mirrorMaterial.dispose()
    },
    [geometry, material, mirrorMaterial],
  )

  // Share the instance matrix buffer with the reflection copy.
  useEffect(() => {
    if (mirrorRef.current && meshRef.current) mirrorRef.current.instanceMatrix = meshRef.current.instanceMatrix
  }, [reflections])

  const assemblyDuration = 2.4
  const lastDelay = useMemo(() => Math.max(...blocks.map((b) => b.delay)), [blocks])

  useFrame((state) => {
    const mesh = meshRef.current
    if (!mesh) return
    const t = state.clock.elapsedTime
    if (start.current === null) start.current = t
    const since = t - start.current
    const assembling = !reducedMotion && since < lastDelay + assemblyDuration + 0.1
    const bob = !reducedMotion
    if (!assembling && !bob && settled.current) return

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i]!
      let p = 1
      if (!reducedMotion) p = Math.min(1, Math.max(0, (since - b.delay) / assemblyDuration))
      const e = easeOutExpo(p)
      const drift = bob && b.kind !== 'monolith' && b.kind !== 'frame' ? Math.sin(t * 0.55 + b.floor * 0.45 + i * 0.013) * (b.kind === 'step' ? 0.05 : 0.035) : 0
      tmpObj.position.set(
        b.from[0] + (b.position[0] - b.from[0]) * e,
        b.from[1] + (b.position[1] - b.from[1]) * e + drift,
        b.from[2] + (b.position[2] - b.from[2]) * e,
      )
      qFrom.setFromEuler(tmpEuler.set(...b.fromRotation))
      qTo.setFromEuler(tmpEuler.set(...b.rotation))
      tmpObj.quaternion.copy(qFrom).slerp(qTo, e)
      tmpObj.scale.set(b.size[0], b.size[1], b.size[2])
      tmpObj.updateMatrix()
      mesh.setMatrixAt(i, tmpObj.matrix)
      // Lines draw in fast; solid follows (see shader).
      if (assembling || !settled.current) revealAttr.setX(i, Math.min(1, p * 1.15))
    }
    mesh.instanceMatrix.needsUpdate = true
    if (assembling || !settled.current) revealAttr.needsUpdate = true
    if (!assembling) settled.current = true
  })

  return (
    <group>
      <instancedMesh ref={meshRef} args={[geometry, material, blocks.length]} frustumCulled={false} dispose={null} />
      {reflections && (
        <group scale={[1, -1, 1]}>
          <instancedMesh ref={mirrorRef} args={[geometry, mirrorMaterial, blocks.length]} frustumCulled={false} dispose={null} renderOrder={1} />
        </group>
      )}
      {mode === 'explore' ? null : null}
    </group>
  )
}

/* ------------------------------- Summit --------------------------------- */

function Summit({ height, uniforms, reducedMotion }: { height: number; uniforms: Uniforms; reducedMotion: boolean }) {
  const cube = useRef<THREE.Mesh>(null)
  const beamMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: uniforms.uEdgeColor, uTime: uniforms.uTime },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uTime; varying vec2 vUv;
          void main(){
            float core = smoothstep(0.5, 0.0, abs(vUv.x - 0.5));
            float fade = smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
            float flicker = 0.85 + 0.15 * sin(uTime * 3.0 + vUv.y * 40.0);
            float a = pow(core, 3.0) * fade * flicker;
            gl_FragColor = vec4(uColor * a * 2.2, a);
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [uniforms],
  )
  const cubeMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7a3d').multiplyScalar(2.2), toneMapped: false }), [])
  useEffect(
    () => () => {
      beamMaterial.dispose()
      cubeMaterial.dispose()
    },
    [beamMaterial, cubeMaterial],
  )
  useFrame((state) => {
    if (!cube.current || reducedMotion) return
    const t = state.clock.elapsedTime
    cube.current.rotation.set(t * 0.4, t * 0.6, 0)
    cube.current.position.y = height + 1.1 + Math.sin(t * 0.8) * 0.12
  })
  return (
    <group>
      <mesh ref={cube} position={[0, height + 1.1, 0]} material={cubeMaterial} rotation={[0.6, 0.8, 0]}>
        <boxGeometry args={[0.42, 0.42, 0.42]} />
      </mesh>
      {/* Two crossed planes make a volumetric-looking beam from the summit into the sky. */}
      <mesh position={[0, height + 1.1 + 30, 0]} material={beamMaterial}>
        <planeGeometry args={[0.7, 60]} />
      </mesh>
      <mesh position={[0, height + 1.1 + 30, 0]} rotation={[0, Math.PI / 2, 0]} material={beamMaterial}>
        <planeGeometry args={[0.7, 60]} />
      </mesh>
    </group>
  )
}

/* -------------------------------- Motes --------------------------------- */

function Motes({ count, height, color }: { count: number; height: number; color: string }) {
  const dpr = useThree((s) => s.viewport.dpr)
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    let s = 1234
    const r = () => {
      s = (s * 16807) % 2147483647
      return s / 2147483647
    }
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2
      const rad = 1.4 + Math.pow(r(), 0.7) * 10
      pos.set([Math.cos(a) * rad, r() * height, Math.sin(a) * rad], i * 3)
      seed[i] = r()
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uHeight: { value: height }, uColor: { value: new THREE.Color(color) } },
      vertexShader: motesVertex,
      fragmentShader: motesFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry: g, material: m }
  }, [count, height, color])
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )
  useFrame((state) => {
    material.uniforms.uTime!.value = state.clock.elapsedTime
    material.uniforms.uPixelRatio!.value = dpr
  })
  return <points geometry={geometry} material={material} frustumCulled={false} dispose={null} />
}

/* ------------------------------ Camera rig ------------------------------ */

const lookTarget = new THREE.Vector3()
const desiredPos = new THREE.Vector3()

function CameraRig({
  mode,
  inputs,
  floors,
  stage,
  reducedMotion,
}: {
  mode: 'hero' | 'explore'
  inputs: WorldInputs
  floors: number
  stage: number | null
  reducedMotion: boolean
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const smooth = useRef({ x: 0, y: 0, lookY: 6, init: false })
  const bands = useMemo(() => stageBands(floors), [floors])
  const top = towerHeight(floors)

  useFrame((state, delta) => {
    const aspect = size.width / Math.max(1, size.height)
    const dt = Math.min(delta, 1 / 20)
    const t = state.clock.elapsedTime
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 2.4)

    if (mode === 'hero') {
      const p = inputs.scroll.current ?? 0
      const ptr = inputs.pointer.current ?? { x: 0, y: 0 }
      const L = heroLayout(aspect)
      const sway = reducedMotion ? 0 : Math.sin(t * 0.12) * 0.5
      desiredPos.set(ptr.x * 0.9 + sway, L.camY + p * 9 - ptr.y * 0.4, L.dist - p * 8)
      const lookY = L.lookY + p * 7
      if (!smooth.current.init) {
        camera.position.copy(desiredPos)
        smooth.current.lookY = lookY
        smooth.current.init = true
      }
      camera.position.lerp(desiredPos, k)
      smooth.current.lookY += (lookY - smooth.current.lookY) * k
      lookTarget.set(L.lookX, smooth.current.lookY, 0)
      camera.lookAt(lookTarget)
    } else {
      const o = inputs.orbit?.current ?? { yaw: 0.4, pitch: 0.12, distance: 22, interacting: false }
      const band = stage !== null && stage !== undefined ? bands[stage] : null
      const focusY = band ? BASE_Y + ((band[0] + band[1]) / 2) * FLOOR_SPACING : top * 0.45
      const yaw = o.yaw
      const pitch = o.pitch
      desiredPos.set(Math.sin(yaw) * Math.cos(pitch) * o.distance, focusY + Math.sin(pitch) * o.distance, Math.cos(yaw) * Math.cos(pitch) * o.distance)
      if (!smooth.current.init) {
        camera.position.copy(desiredPos)
        smooth.current.lookY = focusY
        smooth.current.init = true
      }
      camera.position.lerp(desiredPos, k)
      smooth.current.lookY += (focusY - smooth.current.lookY) * k
      lookTarget.set(0, smooth.current.lookY, 0)
      camera.lookAt(lookTarget)
    }
  })
  return null
}

/* ------------------------- Atmosphere controller ------------------------ */

const tmpColor = new THREE.Color()

function AtmosphereController({
  uniforms,
  timeOfDay,
  blueprint,
  stage,
  floors,
  mode,
  reducedMotion,
  sunX,
}: {
  sunX: number
  uniforms: Uniforms
  timeOfDay: TimeOfDay
  blueprint: boolean
  stage: number | null
  floors: number
  mode: 'hero' | 'explore'
  reducedMotion: boolean
}) {
  const bands = useMemo(() => stageBands(floors), [floors])
  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20)
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 1.6)
    uniforms.uTime.value = reducedMotion ? 12 : state.clock.elapsedTime
    const atmo = atmospheres[timeOfDay]
    for (const key of colorKeys) {
      tmpColor.set(atmo[atmoMap[key]] as string)
      uniforms[key].value.lerp(tmpColor, k)
    }
    uniforms.uStars.value += (atmo.stars - uniforms.uStars.value) * k
    const targetSun = sunDirection(atmo.sunElevation, sunX)
    uniforms.uSunDir.value.lerp(targetSun, k).normalize()
    uniforms.uBlueprint.value += ((blueprint ? 1 : 0) - uniforms.uBlueprint.value) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 2.2))
    const band = stage !== null ? bands[stage] : undefined
    if (band) uniforms.uBand.value.set(band[0], band[1])
    uniforms.uBandMix.value += ((band ? 1 : 0) - uniforms.uBandMix.value) * k
    uniforms.uEdge.value = mode === 'explore' ? 0.32 : 0.2
  })
  return null
}

/* ------------------------- Adaptive performance ------------------------- */

function AdaptivePerformance({ min, max, onDrop }: { min: number; max: number; onDrop?: () => void }) {
  const setDpr = useThree((s) => s.setDpr)
  const current = useRef(Math.min(max, typeof window !== 'undefined' ? window.devicePixelRatio : 1))
  const samples = useRef<number[]>([])
  const strikes = useRef(0)
  const lastChange = useRef(0)

  useFrame((state, delta) => {
    samples.current.push(delta)
    if (samples.current.length < 60) return
    const avg = samples.current.reduce((a, b) => a + b, 0) / samples.current.length
    samples.current = []
    const now = state.clock.elapsedTime
    if (now - lastChange.current < 2) return
    if (avg > 1 / 36) {
      strikes.current++
      if (current.current > min) {
        current.current = Math.max(min, current.current - 0.25)
        setDpr(current.current)
        lastChange.current = now
      } else if (strikes.current > 4) {
        onDrop?.()
      }
    } else if (avg < 1 / 57 && current.current < max) {
      current.current = Math.min(max, current.current + 0.125)
      setDpr(current.current)
      lastChange.current = now
      strikes.current = 0
    }
  })
  return null
}

/* --------------------------------- Scene -------------------------------- */

function Scene(props: GrowthWorldProps & { towerX: number; sunX: number }) {
  const { settings, inputs, mode, stage = null, blueprint = false, timeOfDay = 'dusk', reducedMotion = false, towerX, sunX } = props
  const uniforms = useMemo(() => createUniforms(atmospheres[timeOfDay]), []) // eslint-disable-line react-hooks/exhaustive-deps
  const blocks = useMemo(() => buildWorld(settings), [settings])
  const height = towerHeight(settings.floors)

  return (
    <>
      <Sky uniforms={uniforms} octaves={settings.octaves} />
      <Sea uniforms={uniforms} octaves={settings.octaves} />
      <group position={[towerX, 0, 0]}>
        <Structure uniforms={uniforms} blocks={blocks} reflections={settings.reflections} reducedMotion={reducedMotion} mode={mode} />
        <Summit height={height} uniforms={uniforms} reducedMotion={reducedMotion} />
        {settings.motes > 0 && !reducedMotion && <Motes count={settings.motes} height={height + 6} color="#ffb48a" />}
      </group>
      <CameraRig mode={mode} inputs={inputs} floors={settings.floors} stage={stage} reducedMotion={reducedMotion} />
      <AtmosphereController sunX={sunX} uniforms={uniforms} timeOfDay={timeOfDay} blueprint={blueprint} stage={stage} floors={settings.floors} mode={mode} reducedMotion={reducedMotion} />
      <AdaptivePerformance min={settings.dpr[0]} max={settings.dpr[1]} onDrop={props.onPerformanceDrop} />
    </>
  )
}

function ResponsiveTower({ children }: { children: (layout: { towerX: number; sunX: number }) => React.ReactNode }) {
  const size = useThree((s) => s.size)
  const L = heroLayout(size.width / Math.max(1, size.height))
  return <>{children({ towerX: L.towerX, sunX: L.sunX })}</>
}

/**
 * The full world inside its own <Canvas>. Imported dynamically, client-only,
 * after the page is interactive (see HeroWorld / ExperienceWorld).
 */
export default function GrowthWorld(props: GrowthWorldProps) {
  const { settings, active = true, onReady, onContextLost, reducedMotion, mode } = props
  return (
    <Canvas
      dpr={settings.dpr}
      frameloop={active ? (reducedMotion ? 'demand' : 'always') : 'never'}
      camera={{ fov: 36, near: 0.1, far: 1200, position: [0, 3, 20] }}
      gl={{ antialias: settings.tier !== 'low', powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor('#07060b')
        const canvas = gl.domElement
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onContextLost?.()
        })
        // Signal readiness after the first frames are on screen.
        let frames = 0
        const tick = () => {
          frames++
          invalidate()
          if (frames < 3) requestAnimationFrame(tick)
          else onReady?.()
        }
        requestAnimationFrame(tick)
      }}
      aria-hidden
      style={{ position: 'absolute', inset: 0, touchAction: mode === 'explore' ? 'none' : 'pan-y' }}
    >
      <ResponsiveTower>{(L) => <Scene {...props} towerX={mode === 'explore' ? 0 : L.towerX} sunX={mode === 'explore' ? 0.1 : L.sunX} />}</ResponsiveTower>
    </Canvas>
  )
}
