/**
 * Sound preference and lazy audio start. Tiny on purpose: the synthesiser
 * itself (sound.ts) is only downloaded once the visitor turns sound on.
 *
 * Sound is always opt-in. Browsers only allow audio after a user gesture,
 * so the AudioContext is created synchronously inside the click or key
 * handler that turned sound on, then handed to the synthesiser.
 */

import type * as SoundApi from './sound'

type SoundModule = typeof SoundApi

const KEY = 'mx-sound'
const listeners = new Set<() => void>()
let enabled = false
let initialised = false
let ctx: AudioContext | null = null
let modulePromise: Promise<SoundModule> | null = null
let armed = false

function notify() {
  listeners.forEach((fn) => fn())
}

function load() {
  modulePromise ??= import('./sound')
  return modulePromise
}

function readPreference() {
  try {
    return localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
}

function startAudio() {
  const AC = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return
  ctx ??= new AC({ latencyHint: 'interactive' })
  void ctx.resume()
  const c = ctx
  void load().then((m) => m.startSound(c))
}

/** A stored "on" preference still needs one gesture before audio may play. */
function armFirstGesture() {
  if (armed) return
  armed = true
  const go = () => {
    window.removeEventListener('pointerdown', go, true)
    window.removeEventListener('keydown', go, true)
    armed = false
    if (enabled) startAudio()
  }
  window.addEventListener('pointerdown', go, true)
  window.addEventListener('keydown', go, true)
}

export function initSound() {
  if (initialised || typeof window === 'undefined') return
  initialised = true
  enabled = readPreference()
  if (enabled) armFirstGesture()
  notify()
}

export function subscribeSound(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export const getSoundEnabled = () => enabled
export const getSoundEnabledServer = () => false

/** Call from inside a click or key handler. */
export function setSound(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* private mode: preference lasts for this page only */
  }
  notify()
  if (on) startAudio()
  else if (modulePromise) void modulePromise.then((m) => m.stopSound())
}

/** Plays a named cue if sound is on and loaded. Silent otherwise. */
export function cue(name: 'intro' | 'whoosh' | 'chime') {
  if (!enabled || !modulePromise) return
  void modulePromise.then((m) => m.cue(name))
}
