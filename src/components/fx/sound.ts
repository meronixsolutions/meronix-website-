/**
 * The Meronix soundscape, synthesised live with the Web Audio API.
 * No audio files: every sound is built from oscillators and filtered noise.
 *
 * - hover:    a soft glass tick, pitched by the pointer's horizontal position
 *             (sweeping across links plays a pentatonic run)
 * - press:    a struck-glass tone on controls, a water drop anywhere else
 * - navigate: an airy whoosh as the next page reveals
 * - typing:   a faint key tick in form fields
 * - scroll:   wind that rises with scroll speed
 * - ambient:  a quiet chord whose filter opens as you go down the page
 *             ("the ascent"); it fades in only when sound is on
 */

import { getEngine } from './engine'

const PENTATONIC = [0, 2, 4, 7, 9]

function pentatonic(base: number, step: number) {
  const octave = Math.floor(step / PENTATONIC.length)
  const degree = PENTATONIC[((step % PENTATONIC.length) + PENTATONIC.length) % PENTATONIC.length] ?? 0
  return base * Math.pow(2, (degree + 12 * octave) / 12)
}

class Synth {
  readonly ctx: AudioContext
  private master: GainNode
  private dry: GainNode
  private wet: GainNode
  private noise: AudioBuffer
  private windGain: GainNode
  private windFilter: BiquadFilterNode
  private padGain: GainNode
  private padFilter: BiquadFilterNode
  private lastTick = 0
  private lastKey = 0
  private unsubs: Array<() => void> = []
  private running = false

  constructor(ctx: AudioContext) {
    this.ctx = ctx
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -18
    comp.knee.value = 12
    comp.ratio.value = 3
    comp.connect(ctx.destination)

    this.master = ctx.createGain()
    this.master.gain.value = 0
    this.master.connect(comp)

    this.dry = ctx.createGain()
    this.dry.connect(this.master)
    const reverb = ctx.createConvolver()
    reverb.buffer = this.impulse(2.6)
    this.wet = ctx.createGain()
    this.wet.gain.value = 0.9
    this.wet.connect(reverb)
    reverb.connect(this.master)

    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const data = this.noise.getChannelData(0)
    // Pinkish noise (Paul Kellet's economy filter): softer than white.
    let b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < data.length; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.99765 * b0 + w * 0.099046
      b1 = 0.963 * b1 + w * 0.2965164
      b2 = 0.57 * b2 + w * 1.0526913
      data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18
    }

    // Scroll wind: looping noise through a moving band-pass.
    const wind = ctx.createBufferSource()
    wind.buffer = this.noise
    wind.loop = true
    this.windFilter = ctx.createBiquadFilter()
    this.windFilter.type = 'bandpass'
    this.windFilter.frequency.value = 420
    this.windFilter.Q.value = 0.8
    this.windGain = ctx.createGain()
    this.windGain.gain.value = 0
    wind.connect(this.windFilter).connect(this.windGain)
    this.windGain.connect(this.dry)
    this.windGain.connect(this.wet)
    wind.start()

    // Ambient chord: D, A, E, F#, A (open, unresolved, airy).
    this.padFilter = ctx.createBiquadFilter()
    this.padFilter.type = 'lowpass'
    this.padFilter.frequency.value = 420
    this.padFilter.Q.value = 0.5
    this.padGain = ctx.createGain()
    this.padGain.gain.value = 0
    this.padFilter.connect(this.padGain)
    this.padGain.connect(this.dry)
    this.padGain.connect(this.wet)
    const notes = [73.42, 110, 164.81, 185, 220, 329.63]
    notes.forEach((f, i) => {
      for (const [type, detune] of [['sine', -5], ['triangle', 6]] as const) {
        const o = ctx.createOscillator()
        o.type = type
        o.frequency.value = f
        o.detune.value = detune
        const g = ctx.createGain()
        g.gain.value = (type === 'sine' ? 0.05 : 0.018) * (i === 0 ? 1.3 : 1) * (i > 3 ? 0.6 : 1)
        // Slow, independent swells so the chord breathes.
        const lfo = ctx.createOscillator()
        lfo.frequency.value = 0.03 + i * 0.017
        const lfoGain = ctx.createGain()
        lfoGain.gain.value = g.gain.value * 0.6
        lfo.connect(lfoGain).connect(g.gain)
        o.connect(g).connect(this.padFilter)
        o.start()
        lfo.start()
      }
    })
  }

  private impulse(seconds: number) {
    const rate = this.ctx.sampleRate
    const len = Math.floor(rate * seconds)
    const buf = this.ctx.createBuffer(2, len, rate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) {
        const t = i / len
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.4) * (t < 0.01 ? t * 100 : 1)
      }
    }
    return buf
  }

  start() {
    if (this.running) return
    this.running = true
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(0.85, now, 0.25)
    this.padGain.gain.setTargetAtTime(0.55, now + 0.3, 1.6)
    const engine = getEngine()
    this.unsubs.push(
      engine.on('hover', (e) => {
        if (e.kind !== 'field') this.tick(engine.pointer.x / Math.max(1, window.innerWidth), e.kind === 'button' ? 1 : 0)
      }),
      engine.on('press', (e) => (e.interactive ? this.glass(e.x / Math.max(1, window.innerWidth)) : this.drop())),
      engine.on('navigate', () => this.whoosh(1)),
      engine.on('menu', (e) => this.whoosh(e.open ? 1 : -1)),
      engine.on('key', () => this.key()),
      engine.on('success', () => this.chime()),
      engine.add(({ dt }) => this.update(engine.scroll.v, engine.scroll.progress, dt)),
    )
    document.addEventListener('visibilitychange', this.onVisibility)
  }

  stop() {
    if (!this.running) return
    this.running = false
    this.unsubs.forEach((u) => u())
    this.unsubs = []
    document.removeEventListener('visibilitychange', this.onVisibility)
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(0, now, 0.12)
    this.padGain.gain.setTargetAtTime(0, now, 0.2)
    window.setTimeout(() => {
      if (!this.running) void this.ctx.suspend()
    }, 900)
  }

  private onVisibility = () => {
    if (document.visibilityState === 'hidden') void this.ctx.suspend()
    else if (this.running) void this.ctx.resume()
  }

  private update(velocity: number, progress: number, dt: number) {
    const now = this.ctx.currentTime
    const speed = Math.min(1, Math.abs(velocity) / 2600)
    const level = speed < 0.03 ? 0 : speed * speed * 0.5 + speed * 0.12
    this.windGain.gain.setTargetAtTime(level, now, 0.12)
    this.windFilter.frequency.setTargetAtTime(320 + speed * 1900 + progress * 300, now, 0.15)
    this.padFilter.frequency.setTargetAtTime(380 + progress * 1700, now, 0.6 + dt)
  }

  /** Soft glass tick on hover. */
  tick(x: number, emphasis: number) {
    const now = this.ctx.currentTime
    if (now - this.lastTick < 0.045) return
    this.lastTick = now
    const f = pentatonic(1046.5, Math.round(x * 9))
    const o = this.ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.value = f
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0, now)
    g.gain.linearRampToValueAtTime(0.03 + emphasis * 0.012, now + 0.003)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)
    const hp = this.ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 700
    o.connect(hp).connect(g)
    g.connect(this.dry)
    g.connect(this.wet)
    o.start(now)
    o.stop(now + 0.14)
  }

  /** Struck glass: inharmonic partials with long, staggered decays. */
  glass(x: number) {
    const now = this.ctx.currentTime
    const base = pentatonic(587.33, Math.round(x * 6))
    const partials: Array<[number, number, number]> = [
      [1, 0.15, 1.7],
      [2.756, 0.06, 0.95],
      [5.404, 0.03, 0.5],
      [8.933, 0.014, 0.28],
    ]
    const out = this.ctx.createGain()
    out.gain.value = 1
    const pan = this.ctx.createStereoPanner()
    pan.pan.value = (x - 0.5) * 0.9
    out.connect(pan)
    pan.connect(this.dry)
    const send = this.ctx.createGain()
    send.gain.value = 0.55
    pan.connect(send).connect(this.wet)
    for (const [ratio, gain, decay] of partials) {
      const o = this.ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = base * ratio
      o.detune.value = (Math.random() - 0.5) * 8
      const g = this.ctx.createGain()
      g.gain.setValueAtTime(0, now)
      g.gain.linearRampToValueAtTime(gain, now + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay)
      o.connect(g).connect(out)
      o.start(now)
      o.stop(now + decay + 0.05)
    }
    // The tap itself: a 6 ms click of bright noise.
    const n = this.ctx.createBufferSource()
    n.buffer = this.noise
    const hp = this.ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 3200
    const ng = this.ctx.createGain()
    ng.gain.setValueAtTime(0.25, now)
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.02)
    n.connect(hp).connect(ng).connect(out)
    n.start(now, Math.random())
    n.stop(now + 0.03)
  }

  /** A water drop: a sine whose pitch falls fast, then a smaller second bubble. */
  drop() {
    const now = this.ctx.currentTime
    const plip = (at: number, from: number, to: number, gain: number) => {
      const o = this.ctx.createOscillator()
      o.type = 'sine'
      o.frequency.setValueAtTime(from, at)
      o.frequency.exponentialRampToValueAtTime(to, at + 0.09)
      const g = this.ctx.createGain()
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(gain, at + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2)
      o.connect(g)
      g.connect(this.dry)
      g.connect(this.wet)
      o.start(at)
      o.stop(at + 0.24)
    }
    const f = 900 + Math.random() * 500
    plip(now, f, f * 0.32, 0.09)
    plip(now + 0.07, f * 1.35, f * 0.5, 0.035)
  }

  /** Airy whoosh. Direction 1 rises (open, arrive), -1 falls (close). */
  whoosh(direction: 1 | -1) {
    const now = this.ctx.currentTime
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    const bp = this.ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.6
    const lo = 260
    const hi = 2600
    bp.frequency.setValueAtTime(direction === 1 ? lo : hi, now)
    bp.frequency.exponentialRampToValueAtTime(direction === 1 ? hi : lo, now + 0.62)
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0, now)
    g.gain.linearRampToValueAtTime(0.5, now + 0.24)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85)
    const pan = this.ctx.createStereoPanner()
    pan.pan.setValueAtTime(-0.6 * direction, now)
    pan.pan.linearRampToValueAtTime(0.6 * direction, now + 0.8)
    src.connect(bp).connect(g).connect(pan)
    pan.connect(this.dry)
    pan.connect(this.wet)
    src.start(now, Math.random())
    src.stop(now + 0.9)
  }

  key() {
    const now = this.ctx.currentTime
    if (now - this.lastKey < 0.03) return
    this.lastKey = now
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    const bp = this.ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 2400 + Math.random() * 1600
    bp.Q.value = 3
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0.18, now)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035)
    src.connect(bp).connect(g).connect(this.dry)
    src.start(now, Math.random() * 1.5)
    src.stop(now + 0.05)
  }

  /** Rising pentatonic arpeggio of glass tones. */
  chime() {
    ;[0, 0.09, 0.18, 0.3].forEach((delay, i) => window.setTimeout(() => this.glass(0.2 + i * 0.2), delay * 1000))
  }

  /** Entering with sound: a swell and a chord. */
  intro() {
    this.whoosh(1)
    ;[0, 0.12, 0.24].forEach((delay, i) => window.setTimeout(() => this.glass(0.1 + i * 0.3), 260 + delay * 1000))
  }
}

let synth: Synth | null = null

export function startSound(ctx: AudioContext) {
  if (!synth || synth.ctx !== ctx) synth = new Synth(ctx)
  void ctx.resume()
  synth.start()
}

export function stopSound() {
  synth?.stop()
}

export function cue(name: 'intro' | 'whoosh' | 'chime') {
  if (!synth) return
  if (name === 'intro') synth.intro()
  else if (name === 'whoosh') synth.whoosh(1)
  else synth.chime()
}
