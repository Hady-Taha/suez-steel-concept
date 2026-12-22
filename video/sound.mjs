/**
 * Sound design for the film — synthesised here, no samples and no voice.
 *
 *   node sound.mjs      → out/sound.wav (48 kHz, stereo, 16-bit)
 *
 * Every effect is placed from the timing sheet in cues.js, the same one the
 * picture uses. Each key hit carries energy between ~300 Hz and 5 kHz as well
 * as bass, so it still lands on a phone speaker.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { DURATION, T, PROCESS_TICKS, SHUTTER } from './cues.js'

const SR = 48000
const N = Math.ceil(DURATION * SR)
const TAU = Math.PI * 2

/* ── tools ───────────────────────────────────────────────────────────── */

function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const random = mulberry32(1997) // fixed seed → the same sound every run
const white = () => random() * 2 - 1

const samples = (seconds) => Math.max(1, Math.round(seconds * SR))
const buffer = (seconds) => new Float32Array(samples(seconds))
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => {
  x = clamp01(x)
  return x * x * (3 - 2 * x)
}
/** exp sweep from a to b as x goes 0 → 1 */
const sweep = (a, b, x) => a * (b / a) ** x

function noise(seconds) {
  const y = buffer(seconds)
  for (let i = 0; i < y.length; i++) y[i] = white()
  return y
}

/** Brown-ish noise: deep, rumbling. */
function rumbleNoise(seconds) {
  const y = buffer(seconds)
  let acc = 0
  for (let i = 0; i < y.length; i++) {
    acc = acc * 0.985 + white() * 0.16
    y[i] = acc
  }
  return y
}

/**
 * State-variable filter (TPT form — stable while the cut-off is swept).
 * `fc` is a number or a function of progress 0 → 1.
 */
function filter(x, fc, q = 0.707, mode = 'low') {
  const y = new Float32Array(x.length)
  const k = 1 / q
  let ic1 = 0
  let ic2 = 0
  const moving = typeof fc === 'function'
  let g = 0
  let a1 = 0
  let a2 = 0
  let a3 = 0
  const set = (f) => {
    g = Math.tan((Math.PI * Math.min(Math.max(f, 20), SR * 0.45)) / SR)
    a1 = 1 / (1 + g * (g + k))
    a2 = g * a1
    a3 = g * a2
  }
  if (!moving) set(fc)
  for (let i = 0; i < x.length; i++) {
    if (moving && (i & 15) === 0) set(fc(i / x.length))
    const v3 = x[i] - ic2
    const v1 = a1 * ic1 + a2 * v3
    const v2 = ic2 + a2 * ic1 + a3 * v3
    ic1 = 2 * v1 - ic1
    ic2 = 2 * v2 - ic2
    y[i] = mode === 'low' ? v2 : mode === 'high' ? x[i] - k * v1 - v2 : v1 * k
  }
  return y
}

/** Multiply by an envelope given as a function of progress 0 → 1. */
function shape(x, env) {
  for (let i = 0; i < x.length; i++) x[i] *= env(i / x.length)
  return x
}

/** Short fades at both ends, so nothing starts or stops with a click. */
function declick(x, inSeconds = 0.004, outSeconds = 0.01) {
  const a = Math.min(samples(inSeconds), x.length >> 1)
  const b = Math.min(samples(outSeconds), x.length >> 1)
  for (let i = 0; i < a; i++) x[i] *= i / a
  for (let i = 0; i < b; i++) x[x.length - 1 - i] *= i / b
  return x
}

function mix(...parts) {
  const y = new Float32Array(Math.max(...parts.map((p) => p.length)))
  for (const p of parts) for (let i = 0; i < p.length; i++) y[i] += p[i]
  return y
}

const scale = (x, gain) => {
  for (let i = 0; i < x.length; i++) x[i] *= gain
  return x
}

/* ── the mix bus ─────────────────────────────────────────────────────── */

const dry = [new Float32Array(N), new Float32Array(N)]
const send = [new Float32Array(N), new Float32Array(N)]

/**
 * Put a mono sound on the timeline.
 * pan: −1 left … +1 right (may glide to `panTo`). reverb: how much goes to the hall.
 */
function place(sound, at, { gain = 1, pan = 0, panTo, reverb = 0 } = {}) {
  const start = Math.round(at * SR)
  for (let i = 0; i < sound.length; i++) {
    const j = start + i
    if (j < 0 || j >= N) continue
    const p = panTo === undefined ? pan : pan + (panTo - pan) * (i / sound.length)
    const angle = ((p + 1) * Math.PI) / 4
    const l = Math.cos(angle) * sound[i] * gain
    const r = Math.sin(angle) * sound[i] * gain
    dry[0][j] += l
    dry[1][j] += r
    send[0][j] += l * reverb
    send[1][j] += r * reverb
  }
}

/** A plain hall (Freeverb layout): eight combs into four all-passes. */
function hall(input, spread) {
  const k = SR / 44100
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => Math.round((d + spread) * k))
  const passes = [556, 441, 341, 225].map((d) => Math.round((d + spread) * k))
  const room = 0.86
  const damp = 0.32
  const out = new Float32Array(input.length)

  for (const size of combs) {
    const line = new Float32Array(size)
    let at = 0
    let store = 0
    for (let i = 0; i < input.length; i++) {
      const y = line[at]
      store = y * (1 - damp) + store * damp
      line[at] = input[i] * 0.02 + store * room
      at = at + 1 === size ? 0 : at + 1
      out[i] += y
    }
  }
  for (const size of passes) {
    const line = new Float32Array(size)
    let at = 0
    for (let i = 0; i < out.length; i++) {
      const delayed = line[at]
      const y = delayed - out[i]
      line[at] = out[i] + delayed * 0.5
      at = at + 1 === size ? 0 : at + 1
      out[i] = y
    }
  }
  return out
}

/* ── instruments ─────────────────────────────────────────────────────── */

/** Air rushing past: band-passed noise whose pitch sweeps, over a low body. */
function whoosh(seconds, { from = 300, to = 5200, q = 1.3, peak = 0.6, body = 0.45 } = {}) {
  const bell = (x) => Math.sin(Math.PI * clamp01(x) ** (Math.log(0.5) / Math.log(peak))) ** 2
  const air = shape(filter(noise(seconds), (x) => sweep(from, to, x), q, 'band'), bell)
  const low = shape(filter(noise(seconds), (x) => sweep(from * 0.5, to * 0.22, x), 0.8, 'low'), bell)
  return declick(mix(air, scale(low, body)))
}

/** The shutter on a cut: sweeps up as it closes, down as it opens. */
function swish() {
  const total = SHUTTER.close + SHUTTER.open + 0.12
  const turn = SHUTTER.close / total
  const pitch = (x) =>
    x < turn ? sweep(500, 6800, x / turn) : sweep(6800, 380, ((x - turn) / (1 - turn)) ** 0.7)
  const env = (x) => (x < turn ? smooth(x / turn) ** 1.5 : (1 - smooth((x - turn) / (1 - turn))) ** 1.4)
  const air = shape(filter(noise(total), pitch, 1.5, 'band'), env)
  const low = shape(filter(noise(total), (x) => pitch(x) * 0.25, 0.8, 'low'), env)
  return declick(mix(air, scale(low, 0.5)))
}

/** A low sine that drops in pitch — the weight under a hit. */
function drop(seconds, { from = 120, to = 40, fall = 0.09, decay = 0.45, drive = 1.8 } = {}) {
  const y = buffer(seconds)
  let phase = 0
  for (let i = 0; i < y.length; i++) {
    const t = i / SR
    phase += (TAU * (to + (from - to) * Math.exp(-t / fall))) / SR
    y[i] = (Math.tanh(Math.sin(phase) * drive) / Math.tanh(drive)) * Math.exp(-t / decay)
  }
  return declick(y, 0.002, 0.03)
}

/** Struck steel: the inharmonic partials of a free metal bar. */
function clang(seconds, base, { ring = 1.5, bright = 0.85, detune = 0 } = {}) {
  const ratios = [1, 2.756, 5.404, 8.933, 13.34, 18.64]
  const y = buffer(seconds)
  ratios.forEach((ratio, k) => {
    const f = base * ratio * (1 + detune)
    if (f > SR * 0.45) return
    const amp = bright ** k / (1 + k * 0.55)
    const decay = ring / (1 + k * 0.85)
    const phase = random() * TAU
    for (let i = 0; i < y.length; i++) {
      const t = i / SR
      y[i] += amp * Math.exp(-t / decay) * Math.sin(TAU * f * t + phase)
    }
  })
  return declick(y, 0.0015, 0.05)
}

/** A burst of filtered noise — the "air" of a hit. */
function burst(seconds, { from = 3200, to = 240, decay = 0.2, mode = 'low' } = {}) {
  const y = filter(noise(seconds), (x) => sweep(from, to, x ** 0.6), 0.75, mode)
  return declick(shape(y, (x) => Math.exp((-x * seconds) / decay)), 0.001, 0.03)
}

/** A sheet of metal struck hard — the mid and high part of a hit. */
function crash(seconds) {
  const air = shape(filter(noise(seconds), (x) => sweep(5200, 1300, x ** 0.5), 0.8, 'band'), (x) =>
    Math.exp((-x * seconds) / 0.26),
  )
  const sheet = buffer(seconds)
  for (let k = 0; k < 14; k++) {
    const f = 700 + random() * 3800
    const decay = 0.16 + random() * 0.4
    const amp = 0.5 + random() * 0.5
    const phase = random() * TAU
    for (let i = 0; i < sheet.length; i++) {
      const t = i / SR
      sheet[i] += amp * Math.exp(-t / decay) * Math.sin(TAU * f * t + phase)
    }
  }
  return declick(mix(air, scale(sheet, 0.09)), 0.001, 0.05)
}

/** Small metallic tick. */
function tick(base = 2100) {
  const seconds = 0.16
  const y = buffer(seconds)
  ;[1, 1.63, 2.41].forEach((ratio, k) => {
    const decay = 0.03 / (1 + k * 0.5)
    for (let i = 0; i < y.length; i++) {
      const t = i / SR
      y[i] += (Math.exp(-t / decay) * Math.sin(TAU * base * ratio * t)) / (1 + k)
    }
  })
  const click = shape(filter(noise(0.006), 5200, 0.7, 'high'), (x) => 1 - x)
  return declick(mix(y, scale(click, 0.5)), 0.0006, 0.02)
}

/** A held chord of soft sines — warmth and air under a scene. */
function pad(seconds, notes, { attack = 0.5, release = 0.8, octave = 0.22 } = {}) {
  const y = buffer(seconds)
  for (const f of notes) {
    const drift = 0.0016 * (random() * 2 - 1)
    const rate = 0.15 + random() * 0.35
    const phase = random() * TAU
    for (let i = 0; i < y.length; i++) {
      const t = i / SR
      const wobble = 0.82 + 0.18 * Math.sin(TAU * rate * t + phase)
      y[i] +=
        wobble *
        (Math.sin(TAU * f * (1 + drift) * t + phase) +
          Math.sin(TAU * f * (1 - drift) * t) * 0.7 +
          Math.sin(TAU * f * 2 * t + phase) * octave)
    }
  }
  const a = attack / seconds
  const r = release / seconds
  return shape(scale(y, 1 / (notes.length * 1.9)), (x) => smooth(x / a) * smooth((1 - x) / r))
}

/** The build-up before the hit: rising noise, a climbing tone, a quickening pulse. */
function riser(seconds) {
  const air = shape(filter(noise(seconds), (x) => sweep(220, 7200, x ** 1.3), 1.8, 'band'), (x) => x ** 1.7)
  const hiss = shape(filter(noise(seconds), 4200, 0.7, 'high'), (x) => x ** 3.2 * 0.5)
  const tone = buffer(seconds)
  let p1 = 0
  let p2 = 0
  let pulse = 0
  for (let i = 0; i < tone.length; i++) {
    const x = i / tone.length
    const f = sweep(110, 440, x ** 1.5)
    p1 += (TAU * f) / SR
    p2 += (TAU * f * 1.4983) / SR // a fifth above
    pulse += (TAU * sweep(5, 26, x)) / SR
    const beat = 0.55 + 0.45 * Math.sin(pulse)
    tone[i] = (Math.tanh(Math.sin(p1) * 2.2) * 0.6 + Math.sin(p2) * 0.4) * beat * x ** 1.9
  }
  const y = mix(scale(air, 1), hiss, scale(filter(tone, 3200, 0.7, 'low'), 0.8))
  return declick(y, 0.02, 0.008)
}

/** Furnace heat: a roar that opens up, a climbing tone, crackling sparks. */
function heat(seconds) {
  const roar = shape(filter(rumbleNoise(seconds), (x) => sweep(220, 2400, x ** 1.2), 0.9, 'low'), (x) => {
    const flutter = 0.8 + 0.2 * Math.sin(TAU * 9 * x * seconds)
    return smooth(x * 1.15) ** 1.4 * flutter
  })
  const air = shape(filter(noise(seconds), (x) => sweep(900, 5200, x), 1.1, 'band'), (x) => x ** 1.8 * 0.9)
  const tone = buffer(seconds)
  let p = 0
  for (let i = 0; i < tone.length; i++) {
    const x = i / tone.length
    p += (TAU * sweep(110, 220, x ** 1.4)) / SR
    tone[i] =
      (Math.sin(p) + Math.sin(p * 2) * 0.55 + Math.sin(p * 3) * 0.4 + Math.sin(p * 4) * 0.22) * x ** 1.5 * 0.5
  }
  return declick(mix(scale(roar, 2.6), air, tone), 0.03, 0.06)
}

/* ── the score ───────────────────────────────────────────────────────── */

const A = { A1: 55, E2: 82.41, A2: 110, A3: 220, E4: 329.63, A4: 440, B4: 493.88, Cs5: 554.37, E5: 659.25, A5: 880 }

/** A full hit: weight, air and struck steel. */
function hit(at, { gain = 1, base = 196, ring = 1.7 } = {}) {
  // The sub starts high (170 Hz) so the punch is still there on small speakers.
  place(drop(1.5, { from: 170, to: 42, decay: 0.45 }), at, { gain: 0.5 * gain, reverb: 0.15 })
  // The crash and the upper clang are what carry the hit on a phone.
  place(crash(1.2), at, { gain: 1.15 * gain, pan: -0.1, reverb: 0.6 })
  place(burst(0.7, { from: 4200, to: 180, decay: 0.16 }), at, { gain: 0.8 * gain, reverb: 0.5 })
  place(burst(0.05, { from: 9000, to: 3000, decay: 0.012, mode: 'high' }), at, { gain: 0.35 * gain, reverb: 0.3 })
  place(clang(2.6, base, { ring, detune: -0.003 }), at, { gain: 0.4 * gain, pan: -0.45, reverb: 0.8 })
  place(clang(2.6, base, { ring, detune: 0.003 }), at, { gain: 0.4 * gain, pan: 0.45, reverb: 0.8 })
  place(clang(2.2, base * 2, { ring: ring * 0.7, bright: 0.75 }), at, { gain: 0.5 * gain, pan: 0.1, reverb: 0.9 })
}

/** A cut between scenes: the shutter's air plus a soft thud as it shuts. */
function cutSound(at, pan) {
  place(swish(), at - SHUTTER.close - 0.03, { gain: 0.5, pan, panTo: -pan, reverb: 0.3 })
  place(drop(0.4, { from: 95, to: 48, fall: 0.05, decay: 0.13, drive: 1.3 }), at, { gain: 0.42, reverb: 0.1 })
  place(burst(0.18, { from: 1800, to: 300, decay: 0.05 }), at, { gain: 0.22, reverb: 0.25 })
}

/* BEFORE — quiet on purpose: a soft arrival, a low room, the page ticking by. */
place(whoosh(0.7, { from: 400, to: 2400, peak: 0.55, body: 0.7 }), T.oldIn, { gain: 0.3, reverb: 0.4 })
place(shape(filter(rumbleNoise(T.curtainIn - T.oldIn), 420, 0.7, 'low'), (x) => smooth(x * 6) * smooth((1 - x) * 3)), T.oldIn, { gain: 0.3 })
for (let i = 0, at = T.oldScrollStart + 0.15; at < T.riser - 0.05; i++, at += 0.3) {
  place(tick(1250 + (i % 2) * 90), at, { gain: 0.24, pan: 0.2 - (i % 3) * 0.2, reverb: 0.25 })
}

/* The hand-over — the riser climbs into the hit as the curtain rips away. */
// It stops a breath before the hit — that short gap is what makes the hit land.
place(riser(T.impact - T.riser - 0.05), T.riser, { gain: 0.9, pan: -0.15, panTo: 0.15, reverb: 0.3 })
place(whoosh(T.impact - T.curtainIn + 0.1, { from: 260, to: 3600, peak: 0.86, body: 0.8 }), T.curtainIn - 0.05, { gain: 0.4, reverb: 0.3 })
hit(T.impact)
place(whoosh(0.9, { from: 5200, to: 500, peak: 0.12, body: 0.3 }), T.impact, { gain: 0.3, pan: 0.3, panTo: -0.3, reverb: 0.5 })

/* AFTER — a warm bed for the whole new site, and air over the opening. */
const bedLength = DURATION - T.impact
place(pad(bedLength, [A.A1, A.E2, A.A2], { attack: 0.9, release: 1.4, octave: 0.35 }), T.impact, { gain: 0.3, reverb: 0.2 })
// The same chord an octave up — the part of the bed a phone can reproduce.
place(pad(bedLength, [A.A3, A.E4, A.A4, A.Cs5], { attack: 1.2, release: 1.4, octave: 0.3 }), T.impact, { gain: 0.42, reverb: 0.6 })
place(pad(T.settle - T.impact + 1.3, [A.A3, A.E4, A.A4, A.Cs5, A.E5], { attack: 0.35, release: 1.6 }), T.impact + 0.05, { gain: 0.3, reverb: 0.9 })

// The window settles into its frame.
place(whoosh(0.85, { from: 2600, to: 320, peak: 0.4, body: 0.6 }), T.settle - 0.05, { gain: 0.3, pan: -0.3, panTo: 0.3, reverb: 0.4 })
place(tick(1700), T.settle + 0.62, { gain: 0.1, reverb: 0.5 })

// Process — machinery turning over, a tick as each stage arrives.
cutSound(T.process, 0.5)
const whir = shape(filter(noise(T.milestone - T.process), 720, 4, 'band'), (x) => {
  const t = x * (T.milestone - T.process)
  return smooth(x * 8) * smooth((1 - x) * 8) * (0.55 + 0.45 * Math.sin(TAU * 13 * t))
})
place(whir, T.process, { gain: 0.34, pan: 0.4, panTo: -0.4, reverb: 0.2 })
PROCESS_TICKS.forEach((at, i) => {
  place(tick(1900 + i * 160), at, { gain: 0.4, pan: 0.3 - i * 0.3, reverb: 0.6 })
  place(clang(0.6, 880 + i * 60, { ring: 0.2, bright: 0.6 }), at, { gain: 0.14, pan: 0.3 - i * 0.3, reverb: 0.7 })
})

// Rolling Mill 3 — a swell as the photograph opens, a bloom when the headline lands.
cutSound(T.milestone, -0.5)
const swellLength = T.milestoneLand - T.milestone
place(shape(filter(noise(swellLength), (x) => sweep(300, 3200, x), 1.2, 'band'), (x) => x ** 1.8), T.milestone + 0.1, { gain: 0.24, pan: 0.5, panTo: 0, reverb: 0.6 })
place(pad(swellLength + 0.3, [A.A2, A.E4 / 2, A.A3], { attack: swellLength * 0.9, release: 0.3 }), T.milestone + 0.1, { gain: 0.34, reverb: 0.5 })
place(drop(0.9, { from: 100, to: 44, fall: 0.07, decay: 0.3, drive: 1.4 }), T.milestoneLand, { gain: 0.5, reverb: 0.2 })
place(burst(0.3, { from: 2400, to: 260, decay: 0.08 }), T.milestoneLand, { gain: 0.24, reverb: 0.5 })
place(pad(1.5, [A.A3, A.Cs5 / 2, A.E4, A.B4, A.Cs5], { attack: 0.05, release: 1.2 }), T.milestoneLand, { gain: 0.5, reverb: 0.9 })
place(clang(1.8, 440, { ring: 0.9, bright: 0.6 }), T.milestoneLand, { gain: 0.2, pan: -0.2, reverb: 0.9 })

// Footer — the wordmark fills with molten steel: heat builds, sparks crackle.
cutSound(T.footer, 0.5)
const heatLength = T.end - T.footer - 0.05
place(heat(heatLength), T.footer + 0.05, { gain: 0.5, reverb: 0.3 })
for (let at = T.footer + 0.25; at < T.end - 0.1; ) {
  const progress = (at - T.footer) / (T.end - T.footer)
  const spark = shape(filter(noise(0.004 + random() * 0.006), 3800 + random() * 3000, 0.7, 'high'), (x) => 1 - x)
  place(spark, at, { gain: 0.06 + random() * 0.15 * progress, pan: random() * 1.6 - 0.8, reverb: 0.3 })
  at += (0.02 + random() * 0.11) / (0.5 + progress * 2)
}

/* END CARD — the last hit, a bright chord, and a tick for every feature. */
cutSound(T.end, 0)
hit(T.end, { gain: 0.85, base: 220, ring: 2.1 })
place(pad(DURATION - T.end, [A.A3, A.E4, A.A4, A.Cs5, A.E5, A.A5], { attack: 0.12, release: 1.5 }), T.end + 0.02, { gain: 0.36, reverb: 0.9 })
place(whoosh(1.0, { from: 380, to: 2400, peak: 0.5, body: 0.5 }), T.end + 0.25, { gain: 0.2, pan: 0.5, panTo: -0.2, reverb: 0.4 })
T.chips.forEach((at, i) => {
  place(tick(2000 + i * 260), at, { gain: 0.2, pan: 0.55, reverb: 0.6 })
})
place(clang(1.6, 1760, { ring: 0.7, bright: 0.5 }), T.chips[2] + 0.3, { gain: 0.07, pan: 0.4, reverb: 0.9 })

/* ── master ──────────────────────────────────────────────────────────── */

const wet = [hall(send[0], 0), hall(send[1], 23)]
const out = [new Float32Array(N), new Float32Array(N)]
const fade = samples(0.45)
let peak = 0

for (let c = 0; c < 2; c++) {
  for (let i = 0; i < N; i++) {
    out[c][i] = dry[c][i] + wet[c][i] * 0.9
    if (i >= N - fade) out[c][i] *= 0.5 - 0.5 * Math.cos((Math.PI * (N - i)) / fade)
    peak = Math.max(peak, Math.abs(out[c][i]))
  }
}

/**
 * Look-ahead limiter. Without it the two big hits set the level of the whole
 * film and everything between them ends up too quiet for a phone. Here the hits
 * are held to the ceiling (at most ~4 dB of reduction) and the rest comes up.
 * Two passes: backwards so the gain is already down when a peak arrives,
 * forwards for a slow release. The gain never exceeds what a sample needs.
 */
const CEILING = 0.84 // −1.5 dBFS: room for peaks between samples and for the AAC encoder
const PUSH = 10 ** (4 / 20)
const gain = (CEILING * PUSH) / peak
const duck = new Float32Array(N)
{
  const attack = 1 - Math.exp(-1 / (0.004 * SR))
  const release = 1 - Math.exp(-1 / (0.14 * SR))
  let v = 1
  for (let i = N - 1; i >= 0; i--) {
    const p = Math.max(Math.abs(out[0][i]), Math.abs(out[1][i])) * gain
    v = Math.min(p > CEILING ? CEILING / p : 1, v + (1 - v) * attack)
    duck[i] = v
  }
  v = 1
  for (let i = 0; i < N; i++) {
    v = Math.min(duck[i], v + (1 - v) * release)
    duck[i] = v
  }
}

const pcm = Buffer.alloc(44 + N * 4)
pcm.write('RIFF', 0)
pcm.writeUInt32LE(36 + N * 4, 4)
pcm.write('WAVEfmt ', 8)
pcm.writeUInt32LE(16, 16)
pcm.writeUInt16LE(1, 20) // PCM
pcm.writeUInt16LE(2, 22) // stereo
pcm.writeUInt32LE(SR, 24)
pcm.writeUInt32LE(SR * 4, 28)
pcm.writeUInt16LE(4, 32)
pcm.writeUInt16LE(16, 34)
pcm.write('data', 36)
pcm.writeUInt32LE(N * 4, 40)

const mono = new Float32Array(N)
let finalPeak = 0
let deepest = 1
for (let i = 0; i < N; i++) {
  const l = out[0][i] * gain * duck[i]
  const r = out[1][i] * gain * duck[i]
  pcm.writeInt16LE(Math.round(l * 32767), 44 + i * 4)
  pcm.writeInt16LE(Math.round(r * 32767), 46 + i * 4)
  mono[i] = (l + r) / 2
  finalPeak = Math.max(finalPeak, Math.abs(l), Math.abs(r))
  deepest = Math.min(deepest, duck[i])
}

// Report: level per quarter second, for the full mix and for what a phone
// speaker keeps of it (everything under ~350 Hz removed).
const WINDOW = 0.25
const rms = (x) => {
  const sums = new Float64Array(Math.ceil(DURATION / WINDOW))
  for (let i = 0; i < N; i++) sums[Math.floor(i / SR / WINDOW)] += x[i] * x[i]
  return [...sums].map((sum) => Math.sqrt(sum / (SR * WINDOW)))
}
const level = rms(mono)
const phone = rms(filter(filter(mono, 350, 0.707, 'high'), 350, 0.707, 'high'))

const here = path.dirname(fileURLToPath(import.meta.url))
await mkdir(path.join(here, 'out'), { recursive: true })
await writeFile(path.join(here, 'out', 'sound.wav'), pcm)

const db = (v) => (20 * Math.log10(Math.max(v, 1e-6))).toFixed(1)
console.log(
  `out/sound.wav — ${DURATION} s, peak ${db(finalPeak)} dBFS, limiter worked at most ${db(deepest)} dB`,
)
console.log(
  'time    full   phone   (dB RMS per quarter second)\n' +
    level
      .map((v, i) => `${(i * WINDOW).toFixed(2).padStart(5)}s ${db(v).padStart(6)} ${db(phone[i]).padStart(7)}`)
      .join('\n'),
)
