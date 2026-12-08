"use client"

import * as React from "react"
import { ArrowDownToLine, Play, Square } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                  Recipes                                   */
/* -------------------------------------------------------------------------- */

/** Attack, optional hold and decay in seconds. `decay` is the time to fall 60 dB. */
export type UiSoundEnvelope = { attack: number; hold?: number; decay: number }

export type UiSoundToneLayer = {
  type: "tone"
  /** Start offset in seconds. */
  at?: number
  wave?: "sine" | "triangle"
  /** Hz. */
  freq: number
  /** Glide to this frequency (Hz) over `glide` seconds. */
  to?: number
  glide?: number
  /** Extra partials as [ratio to freq, relative level]; the fundamental is [1, 1]. */
  partials?: [number, number][]
  lowpass?: number
  gain: number
  pan?: number
  env: UiSoundEnvelope
}

export type UiSoundNoiseLayer = {
  type: "noise"
  at?: number
  filter: "bandpass" | "lowpass" | "highpass"
  /** Filter frequency in Hz, optionally swept to `to` over `glide` seconds. */
  freq: number
  to?: number
  glide?: number
  q?: number
  gain: number
  pan?: number
  /** Pan sweeps to this value over the layer's length (a whoosh crossing the stereo field). */
  panTo?: number
  env: UiSoundEnvelope
}

export type UiSoundLayer = UiSoundToneLayer | UiSoundNoiseLayer

export type UiSoundRecipe = {
  label: string
  /** One line on when to use it. */
  use: string
  family: "touch" | "messages" | "outcomes" | "film"
  /** Send to the shared room, 0–1. */
  room: number
  /** Random variation per play: pitch as a fraction (0.04 = ±4%), level in dB (±). */
  vary: { pitch: number; level: number }
  layers: UiSoundLayer[]
  /** Alternative layer sets; one is picked per play, never the same twice in a row. */
  takes?: UiSoundLayer[][]
  /** For looping sounds: seconds between pulses. */
  loopEvery?: number
}

/* Notes in D major, the key both launch films were scored in */
const N = {
  D3: 146.83, D4: 293.66, Fs4: 369.99, A4: 440, D5: 587.33, Fs5: 739.99, A5: 880, B5: 987.77,
  D6: 1174.66, E6: 1318.51, Fs6: 1479.98,
}
/** Inharmonic glass partials (a struck glass or bell). */
const GLASS: [number, number][] = [[1, 1], [2.756, 0.24], [5.404, 0.07]]
/** A soft pluck: a few harmonics. */
const PLUCK: [number, number][] = [[1, 1], [2, 0.22], [3, 0.06]]

/** One soft key take: contact click, a small woody thock, a quieter bottom-out a few ms later. */
function keyTake(f0: number, bottom: number, pan: number): UiSoundLayer[] {
  return [
    { type: "noise", filter: "bandpass", freq: 1900, q: 0.7, gain: 0.34, pan, env: { attack: 0.0012, decay: 0.009 } },
    { type: "tone", freq: f0, partials: [[1, 1], [2.1, 0.25]], gain: 0.2, pan, env: { attack: 0.0015, decay: 0.03 } },
    { type: "noise", at: bottom, filter: "bandpass", freq: 1500, q: 0.8, gain: 0.16, pan, env: { attack: 0.001, decay: 0.008 } },
    { type: "tone", at: bottom, freq: f0 * 0.8, gain: 0.1, pan, env: { attack: 0.0015, decay: 0.02 } },
  ]
}

const RECIPES = {
  tap: {
    label: "Tap", use: "A button press", family: "touch", room: 0.08, vary: { pitch: 0.05, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 3400, q: 1.4, gain: 0.42, env: { attack: 0.0015, decay: 0.014 } },
      { type: "tone", freq: N.D6, to: 900, glide: 0.03, gain: 0.26, env: { attack: 0.002, decay: 0.05 } },
    ],
  },
  "toggle-on": {
    label: "Toggle on", use: "A switch turns on", family: "touch", room: 0.1, vary: { pitch: 0.03, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 2800, q: 1.2, gain: 0.26, env: { attack: 0.0015, decay: 0.01 } },
      { type: "tone", wave: "triangle", freq: N.A5, lowpass: 4000, gain: 0.2, env: { attack: 0.002, decay: 0.06 } },
      { type: "noise", at: 0.05, filter: "bandpass", freq: 3300, q: 1.2, gain: 0.2, env: { attack: 0.0015, decay: 0.008 } },
      { type: "tone", at: 0.05, wave: "triangle", freq: N.D6, lowpass: 4000, gain: 0.22, env: { attack: 0.002, decay: 0.09 } },
    ],
  },
  "toggle-off": {
    label: "Toggle off", use: "A switch turns off", family: "touch", room: 0.1, vary: { pitch: 0.03, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 3300, q: 1.2, gain: 0.22, env: { attack: 0.0015, decay: 0.01 } },
      { type: "tone", wave: "triangle", freq: N.D6, lowpass: 4000, gain: 0.17, env: { attack: 0.002, decay: 0.05 } },
      { type: "noise", at: 0.05, filter: "bandpass", freq: 2600, q: 1.2, gain: 0.18, env: { attack: 0.0015, decay: 0.008 } },
      { type: "tone", at: 0.05, wave: "triangle", freq: N.A5, lowpass: 3200, gain: 0.19, env: { attack: 0.002, decay: 0.08 } },
    ],
  },
  select: {
    label: "Select", use: "An item is chosen", family: "touch", room: 0.12, vary: { pitch: 0.04, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 4200, q: 2, gain: 0.2, env: { attack: 0.0015, decay: 0.006 } },
      { type: "tone", freq: N.E6, partials: GLASS, gain: 0.2, env: { attack: 0.002, decay: 0.13 } },
    ],
  },
  key: {
    label: "Key", use: "One keystroke; four takes rotate", family: "touch", room: 0.06, vary: { pitch: 0.04, level: 1.5 },
    layers: keyTake(820, 0.009, -0.1),
    takes: [keyTake(820, 0.009, -0.1), keyTake(760, 0.012, 0.05), keyTake(900, 0.01, 0.12), keyTake(700, 0.014, -0.04)],
  },
  pop: {
    label: "Pop", use: "Something appears", family: "touch", room: 0.1, vary: { pitch: 0.06, level: 1.5 },
    layers: [
      { type: "noise", filter: "lowpass", freq: 3000, gain: 0.1, env: { attack: 0.0015, decay: 0.004 } },
      { type: "tone", freq: 440, to: 920, glide: 0.018, gain: 0.34, env: { attack: 0.002, decay: 0.09 } },
    ],
  },
  send: {
    label: "Send", use: "A message goes out", family: "messages", room: 0.12, vary: { pitch: 0.04, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 800, to: 3400, glide: 0.13, q: 1.1, gain: 0.5, pan: -0.25, panTo: 0.35, env: { attack: 0.06, decay: 0.14 } },
      { type: "tone", freq: N.D5, to: N.D6, glide: 0.1, gain: 0.08, env: { attack: 0.02, decay: 0.12 } },
    ],
  },
  receive: {
    label: "Receive", use: "A message arrives", family: "messages", room: 0.2, vary: { pitch: 0.03, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 5000, q: 1.5, gain: 0.07, env: { attack: 0.0015, decay: 0.004 } },
      { type: "tone", freq: N.Fs5, partials: GLASS, gain: 0.15, env: { attack: 0.002, decay: 0.35 } },
      { type: "tone", at: 0.09, freq: N.B5, partials: GLASS, gain: 0.17, env: { attack: 0.002, decay: 0.5 } },
    ],
  },
  notification: {
    label: "Notification", use: "Something needs your attention", family: "messages", room: 0.22, vary: { pitch: 0.03, level: 1.5 },
    layers: [
      { type: "tone", freq: N.A5, partials: GLASS, gain: 0.12, pan: -0.15, env: { attack: 0.002, decay: 0.5 } },
      { type: "tone", at: 0.08, freq: N.D6, partials: GLASS, gain: 0.12, env: { attack: 0.002, decay: 0.55 } },
      { type: "tone", at: 0.16, freq: N.Fs6, partials: GLASS, gain: 0.13, pan: 0.15, env: { attack: 0.002, decay: 0.8 } },
    ],
  },
  thinking: {
    label: "Thinking", use: "Working; loops only while a flag is on", family: "messages", room: 0.2, vary: { pitch: 0.02, level: 1 },
    loopEvery: 1.15,
    layers: [
      { type: "tone", freq: N.D5, partials: [[1, 1], [2, 0.15]], lowpass: 1800, gain: 0.09, env: { attack: 0.09, hold: 0.04, decay: 0.4 } },
      { type: "tone", freq: N.D4, gain: 0.06, env: { attack: 0.1, decay: 0.35 } },
    ],
  },
  confirm: {
    label: "Confirm", use: "An action went through", family: "outcomes", room: 0.16, vary: { pitch: 0.03, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 3000, q: 1.2, gain: 0.1, env: { attack: 0.0015, decay: 0.006 } },
      { type: "tone", freq: N.D5, partials: PLUCK, gain: 0.17, env: { attack: 0.002, decay: 0.28 } },
      { type: "tone", at: 0.075, freq: N.A5, partials: PLUCK, gain: 0.19, env: { attack: 0.002, decay: 0.4 } },
    ],
  },
  success: {
    label: "Success", use: "A task finished well", family: "outcomes", room: 0.24, vary: { pitch: 0.03, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 3200, q: 1.2, gain: 0.08, env: { attack: 0.0015, decay: 0.006 } },
      { type: "tone", freq: N.D4, gain: 0.08, env: { attack: 0.004, decay: 0.6 } },
      { type: "tone", freq: N.D5, partials: GLASS, gain: 0.1, pan: -0.2, env: { attack: 0.002, decay: 0.8 } },
      { type: "tone", at: 0.035, freq: N.Fs5, partials: GLASS, gain: 0.1, pan: 0.1, env: { attack: 0.002, decay: 0.8 } },
      { type: "tone", at: 0.07, freq: N.A5, partials: GLASS, gain: 0.1, pan: -0.05, env: { attack: 0.002, decay: 0.85 } },
      { type: "tone", at: 0.12, freq: N.D6, partials: GLASS, gain: 0.11, pan: 0.2, env: { attack: 0.002, decay: 0.95 } },
    ],
  },
  error: {
    label: "Error", use: "Something needs another look", family: "outcomes", room: 0.12, vary: { pitch: 0.03, level: 1 },
    layers: [
      { type: "tone", freq: 110, to: 70, glide: 0.04, gain: 0.18, env: { attack: 0.003, decay: 0.08 } },
      { type: "tone", wave: "triangle", freq: N.Fs4, lowpass: 1600, gain: 0.26, env: { attack: 0.004, decay: 0.16 } },
      { type: "tone", at: 0.11, wave: "triangle", freq: N.D4, lowpass: 1400, gain: 0.28, env: { attack: 0.004, decay: 0.26 } },
    ],
  },
  stamp: {
    label: "Stamp", use: "Approved, on the record", family: "outcomes", room: 0.12, vary: { pitch: 0.03, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 2600, q: 0.8, gain: 0.38, env: { attack: 0.0012, decay: 0.006 } },
      { type: "tone", freq: 140, to: 52, glide: 0.025, gain: 0.5, env: { attack: 0.0015, hold: 0.006, decay: 0.14 } },
      { type: "tone", freq: 310, partials: [[1, 1], [2.3, 0.4]], gain: 0.18, env: { attack: 0.0015, decay: 0.07 } },
      { type: "noise", filter: "lowpass", freq: 2200, gain: 0.26, env: { attack: 0.0015, decay: 0.05 } },
      { type: "tone", freq: 48, gain: 0.2, env: { attack: 0.006, decay: 0.22 } },
    ],
  },
  "whoosh-short": {
    label: "Whoosh, short", use: "A quick move or cut", family: "film", room: 0.14, vary: { pitch: 0.05, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 600, to: 2400, glide: 0.12, q: 0.9, gain: 0.5, pan: -0.6, panTo: 0.6, env: { attack: 0.11, decay: 0.22 } },
      { type: "tone", freq: 1568, to: 1520, glide: 0.25, gain: 0.025, env: { attack: 0.1, decay: 0.2 } },
    ],
  },
  "whoosh-long": {
    label: "Whoosh, long", use: "A slow reveal or pull-back", family: "film", room: 0.16, vary: { pitch: 0.05, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 350, to: 1700, glide: 0.34, q: 0.8, gain: 0.52, pan: -0.8, panTo: 0.8, env: { attack: 0.32, decay: 0.5 } },
      { type: "noise", filter: "highpass", freq: 3000, gain: 0.06, env: { attack: 0.3, decay: 0.3 } },
    ],
  },
  rise: {
    label: "Rise", use: "Tension into a reveal", family: "film", room: 0.14, vary: { pitch: 0.03, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 300, to: 4800, glide: 0.75, q: 0.7, gain: 0.36, env: { attack: 0.72, decay: 0.1 } },
      { type: "tone", freq: N.D5, to: N.D6, glide: 0.75, partials: [[1, 1], [2, 0.4], [3, 0.15]], gain: 0.08, env: { attack: 0.72, decay: 0.12 } },
    ],
  },
  land: {
    label: "Land", use: "A card settles into place", family: "film", room: 0.1, vary: { pitch: 0.04, level: 1.5 },
    layers: [
      { type: "noise", filter: "bandpass", freq: 2200, q: 0.8, gain: 0.22, env: { attack: 0.0015, decay: 0.004 } },
      { type: "tone", freq: 150, to: 58, glide: 0.02, gain: 0.46, env: { attack: 0.002, hold: 0.005, decay: 0.11 } },
      { type: "noise", filter: "lowpass", freq: 1700, gain: 0.22, env: { attack: 0.0015, decay: 0.025 } },
      { type: "tone", freq: 230, gain: 0.12, env: { attack: 0.002, decay: 0.05 } },
    ],
  },
  startup: {
    label: "Start-up", use: "The app wakes up", family: "film", room: 0.28, vary: { pitch: 0.02, level: 1 },
    layers: [
      { type: "tone", freq: 120, to: 60, glide: 0.05, gain: 0.2, env: { attack: 0.003, decay: 0.2 } },
      { type: "tone", freq: N.D3, partials: PLUCK, lowpass: 900, gain: 0.12, env: { attack: 0.02, hold: 0.2, decay: 1.2 } },
      { type: "tone", freq: N.D4, partials: GLASS, gain: 0.07, pan: -0.25, env: { attack: 0.002, decay: 0.8 } },
      { type: "tone", at: 0.07, freq: N.A4, partials: GLASS, gain: 0.07, pan: -0.1, env: { attack: 0.002, decay: 0.85 } },
      { type: "tone", at: 0.14, freq: N.D5, partials: GLASS, gain: 0.08, pan: 0.05, env: { attack: 0.002, decay: 0.9 } },
      { type: "tone", at: 0.21, freq: N.Fs5, partials: GLASS, gain: 0.08, pan: 0.15, env: { attack: 0.002, decay: 1 } },
      { type: "tone", at: 0.28, freq: N.A5, partials: GLASS, gain: 0.09, pan: 0.25, env: { attack: 0.002, decay: 1.2 } },
      { type: "noise", filter: "highpass", freq: 5000, gain: 0.025, env: { attack: 0.3, decay: 0.6 } },
    ],
  },
} satisfies Record<string, UiSoundRecipe>

export type UiSoundName = keyof typeof RECIPES

/** Every sound as plain data: its layers, room send and variation. */
export const UI_SOUND_RECIPES: Record<UiSoundName, UiSoundRecipe> = RECIPES
export const UI_SOUND_NAMES = Object.keys(RECIPES) as UiSoundName[]

function layerEnd(l: UiSoundLayer) {
  return (l.at ?? 0) + Math.max(l.env.attack, 0.0015) + (l.env.hold ?? 0) + l.env.decay
}

/** Length of one play in seconds, before the room's tail. */
export function uiSoundLength(name: UiSoundName) {
  const r = UI_SOUND_RECIPES[name]
  const sets = r.takes ?? [r.layers]
  return Math.max(...sets.flat().map(layerEnd))
}

/* -------------------------------------------------------------------------- */
/*                                   Engine                                   */
/* -------------------------------------------------------------------------- */

type Bus = { input: GainNode; room: ConvolverNode; noise: AudioBuffer }
export type UiSoundVariation = { pitch: number; gainDb: number; take: number }
export type UiSoundPlayOptions = {
  /** 0–1, multiplies the kit volume. */
  volume?: number
  /** Pitch multiplier, 1 = as designed. */
  pitch?: number
  /** -1 (left) to 1 (right), added to the recipe's own pan. */
  pan?: number
  /** Reuse a variation (to render exactly what was heard), or `false` for none. Default: a fresh random one. */
  variation?: UiSoundVariation | false
  /** Repeat every `loopEvery` seconds until `stop()`. */
  loop?: boolean
}
export type UiSoundHandle = { stop: () => void; variation: UiSoundVariation; length: number }

const SR = 48000
const ROOM_RT60 = 0.42
const ROOM_LENGTH = 0.7
const TAIL = 0.45
const CEILING = 0.84 // -1.5 dBFS

/** A seeded generator so the room is the same everywhere. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Stereo short room: decorrelated noise, highs dying faster than lows, a few early reflections, energy-normalised. */
function makeRoom(c: BaseAudioContext) {
  const sr = c.sampleRate
  const pre = Math.round(0.004 * sr)
  const n = Math.round(ROOM_LENGTH * sr)
  const buf = c.createBuffer(2, pre + n, sr)
  const a = 1 - Math.exp((-2 * Math.PI * 6000) / sr)
  for (let ch = 0; ch < 2; ch++) {
    const r = rng(11 + ch * 7)
    const d = buf.getChannelData(ch)
    let lo = 0
    let energy = 0
    for (let i = 0; i < n; i++) {
      const t = i / sr
      const x = r() * 2 - 1
      lo += a * (x - lo)
      const hi = x - lo
      const fadeIn = Math.min(1, t / 0.004)
      const v = (lo * Math.exp((-6.91 * t) / ROOM_RT60) + 0.4 * hi * Math.exp((-6.91 * t) / (ROOM_RT60 * 0.3))) * fadeIn
      d[pre + i] = v
    }
    for (let k = 0; k < 8; k++) {
      const dt = 0.002 + r() * 0.028
      d[pre + Math.round(dt * sr)] += (0.6 + r() * 0.8) * Math.exp(-dt / 0.03) * 0.5
    }
    for (let i = 0; i < d.length; i++) energy += d[i] * d[i]
    const g = 1 / Math.sqrt(energy)
    for (let i = 0; i < d.length; i++) d[i] *= g
  }
  return buf
}

/** Soft-knee limiter curve: linear to -6 dBFS, then a tanh shoulder that never passes the ceiling. */
function limiterCurve() {
  const n = 4096
  const k = 0.5
  const curve = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1
    const m = Math.abs(x)
    const y = m <= k ? m : k + (CEILING - k) * Math.tanh((m - k) / (CEILING - k))
    curve[i] = Math.sign(x) * y
  }
  return curve
}

function makeBus(c: BaseAudioContext): Bus {
  const input = c.createGain()
  const shaper = c.createWaveShaper()
  shaper.curve = limiterCurve()
  shaper.oversample = "4x"
  const dc = c.createBiquadFilter() // removes DC and sub-rumble the decaying low layers leave behind
  dc.type = "highpass"
  dc.frequency.value = 35
  input.connect(dc).connect(shaper).connect(c.destination)
  const room = c.createConvolver()
  room.normalize = false
  room.buffer = makeRoom(c)
  room.connect(input)
  const noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return { input, room, noise }
}

/** sin² attack (no corner at the start, so no click), optional hold, exponential decay to -60 dB. */
function envelope(p: AudioParam, t: number, peak: number, e: UiSoundEnvelope) {
  const a = Math.max(e.attack, 0.0015)
  const curve = new Float32Array(24)
  for (let i = 0; i < curve.length; i++) curve[i] = peak * Math.sin(((i / (curve.length - 1)) * Math.PI) / 2) ** 2
  p.setValueAtTime(0, t)
  p.setValueCurveAtTime(curve, t, a)
  const h = t + a + (e.hold ?? 0) + 0.0005 // a small gap: Chrome rejects a target that touches the curve's end
  p.setTargetAtTime(0, h, e.decay / 6.91)
  return h + e.decay * 1.5
}

const clampPan = (v: number) => Math.max(-1, Math.min(1, v))

function scheduleLayer(c: BaseAudioContext, bus: Bus, out: AudioNode, l: UiSoundLayer, t0: number, pitch: number, pan: number) {
  const t = t0 + (l.at ?? 0)
  const env = c.createGain()
  env.gain.value = 0
  let tail: AudioNode = env
  if (l.type === "tone" && l.lowpass) {
    const f = c.createBiquadFilter()
    f.type = "lowpass"
    f.frequency.value = l.lowpass
    tail = env.connect(f)
  }
  const p = c.createStereoPanner()
  p.pan.setValueAtTime(clampPan((l.pan ?? 0) + pan), t)
  tail.connect(p).connect(out)
  const end = envelope(env.gain, t, l.gain, l.env)
  const stopAt = end + 0.02
  if (l.type === "noise" && l.panTo !== undefined) p.pan.linearRampToValueAtTime(clampPan(l.panTo + pan), end - l.env.decay * 0.5)

  if (l.type === "tone") {
    for (const [ratio, amp] of l.partials ?? [[1, 1]]) {
      const o = c.createOscillator()
      o.type = ratio === 1 ? l.wave ?? "sine" : "sine"
      const f = l.freq * ratio * pitch
      o.frequency.setValueAtTime(f, t)
      if (l.to) o.frequency.exponentialRampToValueAtTime(l.to * ratio * pitch, t + (l.glide ?? 0.05))
      const g = c.createGain()
      g.gain.value = amp
      o.connect(g).connect(env)
      o.start(t)
      o.stop(stopAt)
    }
  } else {
    const src = c.createBufferSource()
    src.buffer = bus.noise
    src.loop = true
    const f = c.createBiquadFilter()
    f.type = l.filter
    f.Q.value = l.q ?? 0.707
    f.frequency.setValueAtTime(l.freq * pitch, t)
    if (l.to) f.frequency.exponentialRampToValueAtTime(l.to * pitch, t + (l.glide ?? 0.1))
    src.connect(f).connect(env)
    src.start(t, Math.random() * 1.5)
    src.stop(stopAt)
  }
  return stopAt
}

const lastTake: Partial<Record<UiSoundName, number>> = {}

function randomVariation(name: UiSoundName): UiSoundVariation {
  const r = UI_SOUND_RECIPES[name]
  const u = () => Math.random() * 2 - 1
  let take = 0
  if (r.takes && r.takes.length > 1) {
    take = Math.floor(Math.random() * (r.takes.length - 1))
    if (take >= (lastTake[name] ?? -1)) take += 1
    lastTake[name] = take
  }
  return { pitch: 1 + u() * r.vary.pitch, gainDb: u() * r.vary.level, take }
}

const NO_VARIATION: UiSoundVariation = { pitch: 1, gainDb: 0, take: 0 }

/** Schedules one play of `name` into `bus`; returns when it ends (context time). */
function voice(c: BaseAudioContext, bus: Bus, name: UiSoundName, t0: number, o: UiSoundPlayOptions, v: UiSoundVariation, track?: Set<GainNode>) {
  const r = UI_SOUND_RECIPES[name]
  const layers = r.takes?.[v.take] ?? r.layers
  const out = c.createGain()
  out.gain.value = (o.volume ?? 1) * 10 ** (v.gainDb / 20)
  out.connect(bus.input)
  const send = c.createGain()
  send.gain.value = r.room
  out.connect(send).connect(bus.room)
  const pitch = (o.pitch ?? 1) * v.pitch
  let end = t0
  for (const l of layers) end = Math.max(end, scheduleLayer(c, bus, out, l, t0, pitch, o.pan ?? 0))
  if (track) {
    track.add(out)
    window.setTimeout(() => track.delete(out), (end - t0 + 0.1) * 1000)
  }
  return end
}

/* The live context: one per page, created on the first user gesture (browsers start it suspended otherwise). */
let live: { ctx: AudioContext; bus: Bus } | null = null
const voices = new Set<GainNode>()

function ensureLive() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null
  if (!live) {
    const ctx = new AudioContext({ latencyHint: "interactive" })
    live = { ctx, bus: makeBus(ctx) }
  }
  if (live.ctx.state === "suspended") void live.ctx.resume()
  return live
}

/** Fades every sound that is still ringing (used when muting). */
function silenceAll() {
  if (!live) return
  const t = live.ctx.currentTime
  for (const g of voices) {
    g.gain.cancelScheduledValues(t)
    g.gain.setTargetAtTime(0, t, 0.01)
  }
  voices.clear()
}

function playLive(name: UiSoundName, o: UiSoundPlayOptions, isMuted: () => boolean): UiSoundHandle | null {
  const recipe = UI_SOUND_RECIPES[name]
  if (!recipe || isMuted()) return null
  const l = ensureLive()
  if (!l) return null
  const once = () => {
    const v = o.variation === false ? NO_VARIATION : o.variation ?? randomVariation(name)
    voice(l.ctx, l.bus, name, l.ctx.currentTime + 0.005, o, v, voices)
    return v
  }
  const variation = once()
  const length = uiSoundLength(name)
  if (!o.loop) return { stop: () => {}, variation, length }
  let timer = 0
  let stopped = false
  const tick = () => {
    if (stopped || isMuted()) return
    once()
    timer = window.setTimeout(tick, (recipe.loopEvery ?? length + 0.3) * 1000)
  }
  timer = window.setTimeout(tick, (recipe.loopEvery ?? length + 0.3) * 1000)
  return {
    stop: () => {
      stopped = true
      window.clearTimeout(timer)
    },
    variation,
    length,
  }
}

/* -------------------------------------------------------------------------- */
/*                              Offline rendering                             */
/* -------------------------------------------------------------------------- */

export type UiSoundRenderOptions = Omit<UiSoundPlayOptions, "loop"> & { sampleRate?: number }

/**
 * Renders one play through the same graph (layers, room, limiter) in an OfflineAudioContext.
 * The tail is trimmed where it falls below -80 dBFS. Variation is random unless you pass one (or `false`).
 */
export async function renderUiSound(name: UiSoundName, o: UiSoundRenderOptions = {}): Promise<AudioBuffer> {
  const sr = o.sampleRate ?? SR
  const total = uiSoundLength(name) + TAIL
  const c = new OfflineAudioContext({ numberOfChannels: 2, length: Math.ceil(total * sr), sampleRate: sr })
  const bus = makeBus(c)
  const v = o.variation === false ? NO_VARIATION : o.variation ?? randomVariation(name)
  voice(c, bus, name, 0, o, v)
  const out = await c.startRendering()
  // trim the inaudible end of the tail, with a 5 ms fade
  const L = out.getChannelData(0)
  const R = out.getChannelData(1)
  let last = out.length - 1
  while (last > 0 && Math.abs(L[last]) < 1e-4 && Math.abs(R[last]) < 1e-4) last--
  const len = Math.min(out.length, last + Math.round(0.01 * sr))
  const trimmed = new AudioBuffer({ numberOfChannels: 2, length: len, sampleRate: sr })
  const fade = Math.round(0.005 * sr)
  for (let ch = 0; ch < 2; ch++) {
    const src = out.getChannelData(ch)
    const dst = trimmed.getChannelData(ch)
    for (let i = 0; i < len; i++) dst[i] = src[i] * (i > len - fade ? (len - i) / fade : 1)
  }
  return trimmed
}

/** Encodes a buffer as a PCM WAV (24-bit by default, the format the films use). */
export function encodeWav(buf: AudioBuffer, bits: 16 | 24 = 24): Blob {
  const ch = buf.numberOfChannels
  const bps = bits / 8
  const n = buf.length
  const data = n * ch * bps
  const ab = new ArrayBuffer(44 + data)
  const v = new DataView(ab)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, "RIFF")
  v.setUint32(4, 36 + data, true)
  str(8, "WAVE")
  str(12, "fmt ")
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, ch, true)
  v.setUint32(24, buf.sampleRate, true)
  v.setUint32(28, buf.sampleRate * ch * bps, true)
  v.setUint16(32, ch * bps, true)
  v.setUint16(34, bits, true)
  str(36, "data")
  v.setUint32(40, data, true)
  const chans = Array.from({ length: ch }, (_, i) => buf.getChannelData(i))
  const max = bits === 24 ? 8388607 : 32767
  let o = 44
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.round(Math.max(-1, Math.min(1, chans[c][i])) * max)
      if (bits === 24) {
        v.setUint8(o, s & 255)
        v.setUint8(o + 1, (s >> 8) & 255)
        v.setUint8(o + 2, (s >> 16) & 255)
      } else v.setInt16(o, s, true)
      o += bps
    }
  }
  return new Blob([ab], { type: "audio/wav" })
}

/**
 * One sound as a 48 kHz, 24-bit stereo WAV Blob, to drop into a video project. No variation unless you pass one.
 * Like the films' effect files, it is normalised to a -1.5 dBFS peak (the cue's volume sets the mix); pass
 * `normalize: false` to keep the kit's own level.
 */
export async function renderUiSoundWav(name: UiSoundName, o: UiSoundRenderOptions & { normalize?: boolean } = {}): Promise<Blob> {
  const buf = await renderUiSound(name, { variation: false, ...o })
  if (o.normalize !== false) {
    let peak = 0
    for (let ch = 0; ch < buf.numberOfChannels; ch++) for (const x of buf.getChannelData(ch)) peak = Math.max(peak, Math.abs(x))
    const g = peak > 0 ? 10 ** (-1.5 / 20) / peak : 1
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const d = buf.getChannelData(ch)
      for (let i = 0; i < d.length; i++) d[i] *= g
    }
  }
  return encodeWav(buf)
}

/* -------------------------------------------------------------------------- */
/*                                   Hooks                                    */
/* -------------------------------------------------------------------------- */

type Prefs = { muted: boolean; volume: number }
type Store = { get: () => Prefs; set: (p: Partial<Prefs>) => void; subscribe: (fn: () => void) => () => void }
const stores = new Map<string, Store>()
const SERVER_PREFS: Prefs = { muted: true, volume: 0.8 }

function getStore(key: string): Store {
  const found = stores.get(key)
  if (found) return found
  let prefs: Prefs | null = null
  const subs = new Set<() => void>()
  const read = (): Prefs => {
    let reduce = false
    try {
      reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    } catch {
      /* no matchMedia */
    }
    const base: Prefs = { muted: reduce, volume: 0.8 }
    try {
      const raw = window.localStorage.getItem(key)
      if (raw) {
        const p = JSON.parse(raw) as Partial<Prefs>
        return {
          muted: typeof p.muted === "boolean" ? p.muted : base.muted,
          volume: typeof p.volume === "number" ? Math.max(0, Math.min(1, p.volume)) : base.volume,
        }
      }
    } catch {
      /* storage blocked or corrupt */
    }
    return base
  }
  const store: Store = {
    get: () => (prefs ??= typeof window === "undefined" ? SERVER_PREFS : read()),
    set: (p) => {
      const next = { ...store.get(), ...p }
      if (next.muted && !store.get().muted) silenceAll()
      prefs = next
      try {
        window.localStorage.setItem(key, JSON.stringify(next))
      } catch {
        /* storage blocked */
      }
      subs.forEach((fn) => fn())
    },
    subscribe: (fn) => {
      subs.add(fn)
      return () => subs.delete(fn)
    },
  }
  stores.set(key, store)
  return store
}

export type UseUiSoundOptions = {
  /** Multiplies the kit volume for this caller, 0–1. Default 1. */
  volume?: number
  /** Where mute and volume persist. Default "pane-ui-sound". */
  storageKey?: string
}

/**
 * `play(name, { volume, pitch, pan, loop })` plus a persisted `muted` and `volume`. Muted by default when the user
 * prefers reduced motion. The AudioContext is created on the first pointer or key press after mount.
 */
export function useUiSound(options: UseUiSoundOptions = {}) {
  const key = options.storageKey ?? "pane-ui-sound"
  const store = getStore(key)
  const prefs = React.useSyncExternalStore(store.subscribe, store.get, () => SERVER_PREFS)
  const callerVolume = options.volume ?? 1

  React.useEffect(() => {
    if (live) return
    const wake = () => {
      if (!store.get().muted) ensureLive()
      window.removeEventListener("pointerdown", wake, true)
      window.removeEventListener("keydown", wake, true)
    }
    window.addEventListener("pointerdown", wake, true)
    window.addEventListener("keydown", wake, true)
    return () => {
      window.removeEventListener("pointerdown", wake, true)
      window.removeEventListener("keydown", wake, true)
    }
  }, [store])

  const play = React.useCallback(
    (name: UiSoundName, o: UiSoundPlayOptions = {}) => {
      const p = store.get()
      return playLive(name, { ...o, volume: (o.volume ?? 1) * callerVolume * p.volume }, () => store.get().muted)
    },
    [store, callerVolume],
  )
  const setMuted = React.useCallback((muted: boolean) => store.set({ muted }), [store])
  const setVolume = React.useCallback((volume: number) => store.set({ volume: Math.max(0, Math.min(1, volume)) }), [store])

  return { play, muted: prefs.muted, setMuted, volume: prefs.volume, setVolume }
}

/** Plays a looping sound (e.g. "thinking") only while `active` is true and sound is on. */
export function useUiSoundLoop(name: UiSoundName, active: boolean, options?: UseUiSoundOptions) {
  const { play, muted } = useUiSound(options)
  React.useEffect(() => {
    if (!active || muted) return
    const h = play(name, { loop: true })
    return () => h?.stop()
  }, [active, muted, name, play])
}

/* -------------------------------------------------------------------------- */
/*                                 The board                                  */
/* -------------------------------------------------------------------------- */

export type UiSoundsTile = { sound: UiSoundName; label?: string; use?: string }
export type UiSoundsFamily = { label: string; sounds: UiSoundsTile[] }
export type UiSoundsStep = {
  sound: UiSoundName
  /** Milliseconds from the start of the sequence. */
  at: number
  /** For looping sounds: when the loop stops (ms). */
  until?: number
  /** Shown while this step plays; steps without one keep the previous caption. */
  caption?: string
}

export type UiSoundsProps = {
  title?: string
  description?: string
  families?: UiSoundsFamily[]
  /** A short UI story played in order, each sound's tile highlighted in turn. */
  sequence?: UiSoundsStep[]
  sequenceLabel?: string
  storageKey?: string
  className?: string
}

export const DEFAULT_UI_SOUNDS = {
  title: "UI Sounds",
  description: "Nineteen sounds synthesised in the browser, no audio files. Each play varies a little.",
  sequenceLabel: "Play the sequence",
  families: [
    { label: "Touch", sounds: [{ sound: "tap" }, { sound: "toggle-on" }, { sound: "toggle-off" }, { sound: "select" }, { sound: "key" }, { sound: "pop" }] },
    { label: "Messages", sounds: [{ sound: "send" }, { sound: "receive" }, { sound: "notification" }, { sound: "thinking" }] },
    { label: "Outcomes", sounds: [{ sound: "confirm" }, { sound: "success" }, { sound: "error" }, { sound: "stamp" }] },
    { label: "Film", sounds: [{ sound: "whoosh-short" }, { sound: "whoosh-long" }, { sound: "rise" }, { sound: "land" }, { sound: "startup" }] },
  ],
  sequence: [
    { sound: "key", at: 0, caption: "Typing a question" },
    { sound: "key", at: 105 },
    { sound: "key", at: 230 },
    { sound: "key", at: 320 },
    { sound: "key", at: 450 },
    { sound: "key", at: 540 },
    { sound: "key", at: 660 },
    { sound: "send", at: 900, caption: "Sent" },
    { sound: "thinking", at: 1250, until: 3500, caption: "Thinking" },
    { sound: "receive", at: 3650, caption: "The answer arrives" },
    { sound: "confirm", at: 4500, caption: "Saved to the project" },
  ],
} satisfies Required<Omit<UiSoundsProps, "storageKey" | "className">>

const CSS = `
.uis {
  --uis-ink: #000;
  --uis-surface: #fff;
  --uis-accent: #0060e2;
  --uis-t1: color-mix(in oklab, var(--uis-ink) 88%, transparent);
  --uis-t2: color-mix(in oklab, var(--uis-ink) 61%, transparent);
  --uis-t3: color-mix(in oklab, var(--uis-ink) 45%, transparent);
  --uis-t4: color-mix(in oklab, var(--uis-ink) 27%, transparent);
  --uis-fill: color-mix(in oklab, var(--uis-ink) 4%, transparent);
  --uis-fill-2: color-mix(in oklab, var(--uis-ink) 7%, transparent);
  --uis-line: color-mix(in oklab, var(--uis-ink) 7%, transparent);
  --uis-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --uis-ease: cubic-bezier(.22, 1, .36, 1);
  --uis-radius: 16px;
  --uis-tile-radius: 10px;
  --uis-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  container-type: inline-size;
  font: 13px/20px var(--uis-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif));
  color: var(--uis-t1); -webkit-font-smoothing: antialiased; text-align: left;
  background: var(--uis-surface); box-shadow: var(--uis-shadow); border-radius: var(--uis-radius);
}
:is(.dark, [data-theme="dark"]) .uis {
  --uis-ink: #fff;
  --uis-surface: #1c1c1e;
  --uis-accent: #4d8dff;
  --uis-t1: color-mix(in oklab, var(--uis-ink) 90%, transparent);
  --uis-t2: color-mix(in oklab, var(--uis-ink) 62%, transparent);
  --uis-t3: color-mix(in oklab, var(--uis-ink) 46%, transparent);
  --uis-t4: color-mix(in oklab, var(--uis-ink) 28%, transparent);
  --uis-fill: color-mix(in oklab, var(--uis-ink) 5%, transparent);
  --uis-fill-2: color-mix(in oklab, var(--uis-ink) 9%, transparent);
  --uis-line: color-mix(in oklab, var(--uis-ink) 10%, transparent);
  --uis-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
}
html[data-style="mono"] .uis {
  --uis-ink: #000; --uis-surface: #fff; --uis-accent: #111; --uis-shadow: 0 0 0 1px rgb(0 0 0 / .14);
  --uis-line: color-mix(in oklab, var(--uis-ink) 12%, transparent);
  --uis-ease: cubic-bezier(.2, .9, .1, 1); --uis-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  --uis-radius: 6px; --uis-tile-radius: 4px;
}
html[data-style="mono"].dark .uis { --uis-ink: #fff; --uis-surface: #0a0a0a; --uis-accent: #f2f2f2; --uis-shadow: 0 0 0 1px rgb(255 255 255 / .16) }
html[data-style="mono"] .uis-title { font-size: 14px; letter-spacing: 0 }
html[data-style="mono"] .uis-name { font-size: 12.5px }
html[data-style="mono"] .uis-tile { background: transparent; box-shadow: inset 0 0 0 1px var(--uis-line) }
html[data-style="mono"] .uis-tile[data-playing] { box-shadow: inset 0 0 0 1px var(--uis-accent) }
html[data-style="glass"] .uis {
  --uis-ink: var(--pane-ink); --uis-surface: var(--pane-solid); --uis-accent: var(--pane-accent); --uis-shadow: var(--pane-shadow);
  --uis-ease: var(--pane-ease); --uis-font: var(--pane-font);
  --uis-t1: var(--pane-t1); --uis-t2: var(--pane-t2); --uis-t3: var(--pane-t3); --uis-t4: var(--pane-t4);
  --uis-line: color-mix(in oklab, var(--pane-ink) 12%, transparent);
  --uis-fill: color-mix(in oklab, var(--pane-ink) 5%, transparent);
  --uis-fill-2: color-mix(in oklab, var(--pane-ink) 9%, transparent);
  --uis-radius: 22px; --uis-tile-radius: 14px;
  background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card);
}
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .uis { -webkit-backdrop-filter: blur(22px) saturate(2); backdrop-filter: blur(22px) saturate(2) }
  html[data-style="glass"].dark .uis { -webkit-backdrop-filter: blur(22px) saturate(1.8); backdrop-filter: blur(22px) saturate(1.8) }
  html[data-style="glass"][data-refract] .uis { -webkit-backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.05); backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.05) }
  html[data-style="glass"].dark[data-refract] .uis { -webkit-backdrop-filter: url(#pane-glass-card-d) saturate(1.7) brightness(1.12); backdrop-filter: url(#pane-glass-card-d) saturate(1.7) brightness(1.12) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .uis { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.uis *, .uis *::before, .uis *::after { box-sizing: border-box }
:where(.uis) button, :where(.uis) input { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; -webkit-tap-highlight-color: transparent }
:where(.uis) button { cursor: pointer; text-align: inherit }
:where(.uis) h2, :where(.uis) h3, :where(.uis) p { margin: 0 }
.uis :focus-visible { outline: 2px solid var(--uis-accent); outline-offset: 2px }

.uis-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 14px 24px; padding: 20px 22px 18px }
.uis-intro { min-width: 0; flex: 1 1 260px }
.uis-title { font-size: 15px; line-height: 22px; font-weight: 500; color: var(--uis-t1); letter-spacing: -.005em }
.uis-desc { margin-top: 2px; color: var(--uis-t3); min-height: 20px }
.uis-desc[data-live] { color: var(--uis-t2) }
.uis-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px }

.uis-seq { display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px 0 10px; border-radius: 8px;
  background: var(--uis-fill-2); color: var(--uis-t1); font-weight: 500; white-space: nowrap;
  transition: background-color .16s var(--uis-ease), transform .16s var(--uis-ease) }
.uis-seq:hover { background: color-mix(in oklab, var(--uis-ink) 11%, transparent) }
.uis-seq:active { transform: scale(.97) }
.uis-seq svg { width: 13px; height: 13px; flex: none }

.uis-vol { display: inline-flex; align-items: center; gap: 10px; color: var(--uis-t2) }
.uis-vol input { -webkit-appearance: none; appearance: none; width: 96px; height: 20px; background: transparent; cursor: pointer }
.uis-vol input::-webkit-slider-runnable-track { height: 2px; border-radius: 2px;
  background: linear-gradient(to right, var(--uis-t2) var(--uis-v), var(--uis-line) var(--uis-v)) }
.uis-vol input::-moz-range-track { height: 2px; border-radius: 2px; background: var(--uis-line) }
.uis-vol input::-moz-range-progress { height: 2px; border-radius: 2px; background: var(--uis-t2) }
.uis-vol input::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; margin-top: -5px; border-radius: 50%;
  background: #fff; box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2) }
.uis-vol input::-moz-range-thumb { width: 12px; height: 12px; border: 0; border-radius: 50%; background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2) }
.uis-vol input:disabled { opacity: .45; cursor: default }
.uis-vol output { min-width: 28px; font: 12px/20px var(--uis-mono); color: var(--uis-t3); font-variant-numeric: tabular-nums }

.uis-switch { display: inline-flex; align-items: center; gap: 9px; color: var(--uis-t2) }
.uis-knob { position: relative; width: 30px; height: 18px; border-radius: 9px; background: var(--uis-fill-2); flex: none;
  transition: background-color .2s var(--uis-ease) }
.uis-knob::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%;
  background: var(--uis-surface); box-shadow: 0 0 0 .5px rgb(0 0 0 / .12), 0 1px 2px rgb(0 0 0 / .18);
  transition: transform .24s var(--uis-ease) }
.uis-switch[aria-checked="true"] .uis-knob { background: var(--uis-t1) }
.uis-switch[aria-checked="true"] .uis-knob::after { transform: translateX(12px) }
html[data-style="mono"] .uis-knob::after { border-radius: 2px } html[data-style="mono"] .uis-knob { border-radius: 3px }

.uis-body { padding: 4px 22px 22px; display: flex; flex-direction: column; gap: 20px }
.uis-fam { display: flex; flex-direction: column; gap: 8px }
.uis-fam-label { font-size: 12.5px; color: var(--uis-t3); font-weight: 400; padding-left: 2px }
.uis-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(max(168px, calc((100% - 40px) / 6)), 1fr)); gap: 8px }

.uis-tile { position: relative; border-radius: var(--uis-tile-radius); background: var(--uis-fill);
  transition: background-color .16s var(--uis-ease), box-shadow .2s var(--uis-ease), transform .16s var(--uis-ease) }
.uis-tile:hover { background: var(--uis-fill-2) }
.uis-tile:has(.uis-play:active) { transform: scale(.985) }
.uis-tile[data-playing] { box-shadow: inset 0 0 0 1px var(--uis-accent) }
.uis-play { display: flex; flex-direction: column; width: 100%; height: 100%; padding: 11px 13px 10px; border-radius: inherit; min-height: 100px }
.uis-play:focus-visible { outline-offset: -2px }
.uis-name { font-size: 13.5px; line-height: 20px; font-weight: 500; color: var(--uis-t1); padding-right: 26px }
.uis-use { font-size: 12.5px; line-height: 18px; color: var(--uis-t3); padding-right: 6px }
.uis-foot { margin-top: auto; padding-top: 10px; display: flex; align-items: center; gap: 10px }
.uis-wave { flex: 1; height: 26px; min-width: 0; overflow: visible }
.uis-wave path { fill: none; stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linecap: round }
.uis-flat { stroke: var(--uis-t4) }
.uis-shape { stroke: var(--uis-accent); opacity: .7 }
.uis-tile[data-playing] .uis-shape { opacity: 1 }
.uis-shape[data-draw] { animation: uis-draw var(--uis-len, .4s) linear backwards }
@keyframes uis-draw { from { clip-path: inset(0 100% 0 0) } to { clip-path: inset(0 0 0 0) } }
.uis-len { font: 12px/18px var(--uis-mono); color: var(--uis-t3); font-variant-numeric: tabular-nums; white-space: nowrap }
.uis-dl { position: absolute; top: 9px; right: 9px; width: 24px; height: 24px; display: grid; place-items: center; border-radius: 6px;
  color: var(--uis-t3); opacity: 0; transition: opacity .16s var(--uis-ease), background-color .16s var(--uis-ease), color .16s var(--uis-ease) }
.uis-dl svg { width: 14px; height: 14px }
.uis-tile:hover .uis-dl, .uis-dl:focus-visible, .uis-dl[data-busy] { opacity: 1 }
.uis-dl:hover { background: var(--uis-fill-2); color: var(--uis-t1) }
@media (hover: none) { .uis-dl { opacity: 1 } }
.uis-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }

@container (max-width: 560px) {
  .uis-head { padding: 16px 16px 14px }
  .uis-body { padding: 2px 16px 16px }
  .uis-controls { width: 100%; justify-content: space-between }
  .uis-switch { order: 2 }
  .uis-vol { order: 3; flex: 1 1 100% }
  .uis-vol input { flex: 1; width: auto; min-width: 0 }
  .uis-grid { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)) }
}
@container (max-width: 380px) {
  .uis-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 6px }
  .uis-play { padding: 10px 11px 9px; min-height: 96px }
}
@media (prefers-reduced-motion: reduce) {
  .uis-shape[data-draw] { animation: none }
  .uis-tile, .uis-seq, .uis-knob, .uis-knob::after { transition: none }
  .uis-tile:has(.uis-play:active), .uis-seq:active { transform: none }
}
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .uis { --uis-ink: #000; --uis-surface: #fff; --uis-accent: #111; --uis-shadow: 0 0 0 1px rgb(0 0 0 / .14); --uis-ease: cubic-bezier(.2, .9, .1, 1); --uis-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .uis { --uis-ink: #fff; --uis-surface: #0a0a0a; --uis-accent: #f2f2f2; --uis-shadow: 0 0 0 1px rgb(255 255 255 / .16); --uis-ease: cubic-bezier(.2, .9, .1, 1); --uis-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .uis { --uis-ink: var(--pane-ink); --uis-surface: var(--pane-solid); --uis-accent: var(--pane-accent); --uis-shadow: var(--pane-shadow); --uis-ease: var(--pane-ease); --uis-font: var(--pane-font) }
html[data-style="glass"] .uis { --uis-t1: var(--pane-t1); --uis-t2: var(--pane-t2); --uis-t3: var(--pane-t3); --uis-t4: var(--pane-t4) }
/* /pane:looks */
`

type Wave = { d: string; length: number; id: number }

/** Mirrored peak envelope on a 48 dB scale (so the room's tail stays visible) as vertical hairlines. */
function wavePath(buf: AudioBuffer, bins = 64) {
  const L = buf.getChannelData(0)
  const R = buf.getChannelData(1)
  const per = Math.max(1, Math.floor(buf.length / bins))
  const peaks: number[] = []
  for (let b = 0; b < bins; b++) {
    let m = 0
    for (let i = b * per; i < Math.min(buf.length, (b + 1) * per); i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]))
    peaks.push(m)
  }
  const top = Math.max(...peaks, 1e-6)
  let d = ""
  peaks.forEach((p, i) => {
    const x = ((i + 0.5) / bins) * 100
    const h = Math.max(0.6, Math.min(1, 1 + (20 * Math.log10(Math.max(p, 1e-9) / top)) / 48) * 12)
    d += `M${x.toFixed(2)} ${(13 - h).toFixed(2)}V${(13 + h).toFixed(2)}`
  })
  return d
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/**
 * UI Sounds – a sound kit for interfaces and films, made entirely in the browser.
 *
 * Every sound is synthesised with the Web Audio API from a small recipe: a short transient, a pitched body and a
 * tail through one shared short room (a generated impulse response), each layer with a shaped attack so nothing
 * clicks. Every play varies a little (pitch, level, and the take for the typing key), so repeats never sound
 * mechanical. A soft-knee limiter on the master bus keeps every sound and every overlap under -1.5 dBFS.
 *
 * ```tsx
 * const { play, muted, setMuted } = useUiSound()
 * <button onClick={() => { send(); play("send") }}>Send</button>
 * useUiSoundLoop("thinking", isThinking)           // a quiet pulse only while the flag is on
 * const wav = await renderUiSoundWav("land")        // the same sound as a 48 kHz, 24-bit WAV Blob for a film
 * ```
 *
 * `<UiSounds />` is the sound board: every sound grouped by family, its real waveform after it plays, a master
 * volume, a mute switch, a short UI story to play in order and a WAV download per sound.
 */
export function UiSounds({
  title = DEFAULT_UI_SOUNDS.title,
  description = DEFAULT_UI_SOUNDS.description,
  families = DEFAULT_UI_SOUNDS.families,
  sequence = DEFAULT_UI_SOUNDS.sequence,
  sequenceLabel = DEFAULT_UI_SOUNDS.sequenceLabel,
  storageKey,
  className,
}: UiSoundsProps) {
  const { play, muted, setMuted, volume, setVolume } = useUiSound({ storageKey })
  const uid = React.useId()
  const tiles = React.useMemo(() => families.flatMap((f) => f.sounds.map((s) => s.sound)), [families])
  const [active, setActive] = React.useState(0)
  const [playing, setPlaying] = React.useState<string | null>(null)
  const [waves, setWaves] = React.useState<Partial<Record<string, Wave>>>({})
  const [busy, setBusy] = React.useState<string | null>(null)
  const [caption, setCaption] = React.useState<string | null>(null)
  const [running, setRunning] = React.useState(false)
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const playTimer = React.useRef(0)
  const seq = React.useRef<{ timers: number[]; loops: (() => void)[] }>({ timers: [], loops: [] })
  const waveId = React.useRef(0)

  const highlight = React.useCallback((key: string, ms: number) => {
    setPlaying(key)
    window.clearTimeout(playTimer.current)
    playTimer.current = window.setTimeout(() => setPlaying((p) => (p === key ? null : p)), ms)
  }, [])

  const drawWave = React.useCallback((name: UiSoundName, variation: UiSoundVariation | undefined) => {
    renderUiSound(name, { variation: variation ?? undefined })
      .then((buf) => {
        const id = ++waveId.current
        setWaves((w) => ({ ...w, [name]: { d: wavePath(buf), length: buf.duration, id } }))
      })
      .catch(() => {})
  }, [])

  const trigger = React.useCallback(
    (name: UiSoundName, key: string) => {
      const h = play(name)
      const len = uiSoundLength(name)
      highlight(key, Math.max(260, len * 1000 + 120))
      drawWave(name, h?.variation)
    },
    [play, highlight, drawWave],
  )

  const stopSequence = React.useCallback(() => {
    seq.current.timers.forEach((t) => window.clearTimeout(t))
    seq.current.loops.forEach((s) => s())
    seq.current = { timers: [], loops: [] }
    setRunning(false)
    setCaption(null)
  }, [])

  const runSequence = React.useCallback(() => {
    if (running) return stopSequence()
    setRunning(true)
    const s = seq.current
    let end = 0
    sequence.forEach((step) => {
      const len = step.until !== undefined ? step.until - step.at : uiSoundLength(step.sound) * 1000
      end = Math.max(end, step.at + len)
      s.timers.push(
        window.setTimeout(() => {
          const idx = tiles.indexOf(step.sound)
          const key = idx >= 0 ? `${idx}` : step.sound
          if (step.caption) setCaption(step.caption)
          if (step.until !== undefined) {
            const h = play(step.sound, { loop: true })
            if (h) s.loops.push(h.stop)
            s.timers.push(window.setTimeout(() => h?.stop(), step.until - step.at))
            highlight(key, step.until - step.at)
            drawWave(step.sound, h?.variation)
          } else {
            const h = play(step.sound)
            highlight(key, Math.max(160, Math.min(len + 80, 700)))
            drawWave(step.sound, h?.variation)
          }
        }, step.at),
      )
    })
    s.timers.push(window.setTimeout(stopSequence, end + 600))
  }, [running, sequence, tiles, play, highlight, drawWave, stopSequence])

  React.useEffect(() => () => {
    window.clearTimeout(playTimer.current)
    seq.current.timers.forEach((t) => window.clearTimeout(t))
    seq.current.loops.forEach((s) => s())
  }, [])

  const save = async (name: UiSoundName) => {
    setBusy(name)
    try {
      download(await renderUiSoundWav(name), `ui-${name}.wav`)
    } finally {
      setBusy(null)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"]
    if (!keys.includes(e.key)) return
    const i = refs.current.findIndex((el) => el === document.activeElement)
    if (i < 0) return
    e.preventDefault()
    let next = i
    if (e.key === "ArrowLeft") next = Math.max(0, i - 1)
    else if (e.key === "ArrowRight") next = Math.min(tiles.length - 1, i + 1)
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = tiles.length - 1
    else {
      // the nearest tile in the next row up or down, by position on screen
      const r = refs.current[i]!.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const down = e.key === "ArrowDown"
      let bestRow = Infinity
      let best = -1
      refs.current.forEach((el, j) => {
        if (!el || j === i) return
        const b = el.getBoundingClientRect()
        const dy = down ? b.top - r.top : r.top - b.top
        if (dy < 4) return
        const score = dy * 10000 + Math.abs(b.left + b.width / 2 - cx)
        if (score < bestRow) {
          bestRow = score
          best = j
        }
      })
      // rows differ only by top, so keep the closest row and the nearest column in it
      if (best >= 0) {
        const rowTop = refs.current[best]!.getBoundingClientRect().top
        let near = best
        let dist = Infinity
        refs.current.forEach((el, j) => {
          if (!el) return
          const b = el.getBoundingClientRect()
          if (Math.abs(b.top - rowTop) > 4) return
          const dx = Math.abs(b.left + b.width / 2 - cx)
          if (dx < dist) {
            dist = dx
            near = j
          }
        })
        next = near
      }
    }
    setActive(next)
    refs.current[next]?.focus()
  }

  let index = -1
  return (
    <section className={cn("uis", className)} aria-labelledby={`${uid}-t`}>
      <style href="ui-sounds" precedence="default">
        {CSS}
      </style>
      <header className="uis-head">
        <div className="uis-intro">
          <h2 id={`${uid}-t`} className="uis-title">
            {title}
          </h2>
          <p className="uis-desc" aria-live="polite" data-live={caption ? "" : undefined}>
            {caption ? `${caption}${muted ? " (sound is off)" : ""}` : description}
          </p>
        </div>
        <div className="uis-controls">
          <button type="button" className="uis-seq" onClick={runSequence} aria-pressed={running}>
            {running ? <Square aria-hidden /> : <Play aria-hidden />}
            {running ? "Stop" : sequenceLabel}
          </button>
          <label className="uis-vol">
            <span className="uis-vol-word">Volume</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(volume * 100)}
              disabled={muted}
              style={{ "--uis-v": `${Math.round(volume * 100)}%` } as React.CSSProperties}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              aria-label="Volume"
            />
            <output aria-hidden>{Math.round(volume * 100)}</output>
          </label>
          <button type="button" role="switch" aria-checked={!muted} className="uis-switch" onClick={() => setMuted(!muted)}>
            <span className="uis-knob" aria-hidden />
            Sound
          </button>
        </div>
      </header>
      <div className="uis-body" onKeyDown={onKeyDown}>
        {families.map((fam) => (
          <div key={fam.label} className="uis-fam" role="group" aria-labelledby={`${uid}-${fam.label}`}>
            <h3 id={`${uid}-${fam.label}`} className="uis-fam-label">
              {fam.label}
            </h3>
            <div className="uis-grid">
              {fam.sounds.map((tile) => {
                index += 1
                const i = index
                const r = UI_SOUND_RECIPES[tile.sound]
                const label = tile.label ?? r.label
                const use = tile.use ?? r.use
                const wave = waves[tile.sound]
                const isPlaying = playing === `${i}`
                return (
                  <div key={`${tile.sound}-${i}`} className="uis-tile" data-playing={isPlaying ? "" : undefined}>
                    <button
                      ref={(el) => {
                        refs.current[i] = el
                      }}
                      type="button"
                      className="uis-play"
                      tabIndex={i === active ? 0 : -1}
                      onFocus={() => setActive(i)}
                      onClick={() => trigger(tile.sound, `${i}`)}
                      aria-label={`${label}: ${use}`}
                    >
                      <span className="uis-name">{label}</span>
                      <span className="uis-use">{use}</span>
                      <span className="uis-foot" aria-hidden>
                        <svg className="uis-wave" viewBox="0 0 100 26" preserveAspectRatio="none">
                          {wave ? (
                            <path
                              key={wave.id}
                              className="uis-shape"
                              data-draw=""
                              style={{ "--uis-len": `${Math.max(0.2, wave.length).toFixed(2)}s` } as React.CSSProperties}
                              d={wave.d}
                            />
                          ) : (
                            <path className="uis-flat" d="M0 13H100" />
                          )}
                        </svg>
                        <span className="uis-len">{(wave?.length ?? uiSoundLength(tile.sound) + 0.2).toFixed(2)} s</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="uis-dl"
                      tabIndex={i === active ? 0 : -1}
                      data-busy={busy === tile.sound ? "" : undefined}
                      onClick={() => void save(tile.sound)}
                      aria-label={`Download ${label} as .wav`}
                      title="Download .wav"
                    >
                      <ArrowDownToLine aria-hidden strokeWidth={1.6} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
