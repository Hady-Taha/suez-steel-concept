/**
 * The film: a 15-second before / after of the Suez Steel site.
 *
 * "Before" is a photograph of the current public site (assets/old-ar.jpg,
 * made by shoot-old.mjs). "After" is the real new site, running live in an
 * iframe and scrolled by this script — nothing in it is mocked.
 *
 * The page never plays by itself. render.mjs injects a virtual clock
 * (clock.js) into this page and the iframes, then calls window.__film.frame(i)
 * for every frame and photographs the result.
 */
import '@fontsource-variable/alexandria'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/ibm-plex-sans-arabic/500.css'
import './film.css'

import { gsap } from 'gsap'
import { FPS, DURATION, T, SHUTTER } from './cues.js'

gsap.defaults({ lazy: false })

const clock = window.__clock
const $ = (selector) => document.querySelector(selector)

const FRAME_MS = 1000 / FPS
const STEP = 1 / FPS

/** The window while a caption sits under it. */
const FRAMED = { scale: 0.86, y: 34, borderRadius: 22 }
/** The window on the end card, beside the phone. */
const DOCKED = { scale: 0.5, x: -244, y: 270, borderRadius: 30 }
const PHONE_SCALE = 0.8

/** How far the old site's page is scrolled, in stage pixels. */
const OLD_TRAVEL = 1560

/** Captions wait until the window has shrunk enough to clear the band. */
const AFTER_SETTLE = 0.45

const CAPTIONS = [
  // On screen from the very first frame — that frame is the video's thumbnail.
  { text: 'الموقع الحالي', from: 0, to: T.curtainIn + 0.15, instant: true },
  { text: 'هوية أقوى من أول شاشة', from: T.settle + AFTER_SETTLE, to: T.process },
  { text: 'مراحل التصنيع تتحرك مع التمرير', from: T.process, to: T.milestone },
  { text: 'لحظات الشركة تُحكى بالصورة', from: T.milestone, to: T.footer },
  { text: 'وختام بلون الصلب المنصهر', from: T.footer, to: T.end },
]

/* ── helpers ─────────────────────────────────────────────────────────── */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Generous: the site's pictures come over the network before its intro starts.
async function until(test, label, timeout = 120000) {
  const started = performance.now()
  while (!test()) {
    if (performance.now() - started > timeout) throw new Error(`Timed out waiting for ${label}`)
    await clock.realFrames(1)
  }
}

async function frameLoaded(frame) {
  const ready = () =>
    frame.contentDocument?.readyState === 'complete' &&
    frame.contentWindow.location.href !== 'about:blank'
  if (!ready()) await until(ready, `${frame.id} to load`)
}

/** Reach into a site iframe: its window, its app state and its GSAP. */
async function connect(frame) {
  await frameLoaded(frame)
  const w = frame.contentWindow
  // Same module URLs the app itself imports, so these are its own instances.
  const [app, lib] = await Promise.all([
    w.eval(`import('/src/composables/useApp.js')`),
    w.eval(`import('/src/lib/gsap.js')`),
  ])
  return { w, app, lib, clock: w.__clock }
}

/** Load every picture now — nothing may pop in while frames are being taken. */
async function settle(child) {
  const images = [...child.w.document.images]
  for (const img of images) img.loading = 'eager'
  await Promise.race([Promise.all(images.map((img) => img.decode().catch(() => {}))), sleep(25000)])
  child.lib.ScrollTrigger.refresh()
  await clock.realFrames(3)
}

function noise(target) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const data = ctx.createImageData(size, size)
  // Fixed seed: the grain is the same on every render.
  let seed = 20261222
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  for (let i = 0; i < data.data.length; i += 4) {
    const v = (random() * 255) | 0
    data.data[i] = data.data[i + 1] = data.data[i + 2] = v
    data.data[i + 3] = 255
  }
  ctx.putImageData(data, 0, 0)
  target.style.backgroundImage = `url(${canvas.toDataURL()})`
}

/* ── the timeline ────────────────────────────────────────────────────── */

/** Scroll positions of the two live sites; applied after every seek. */
const scroll = { site: 0, mobile: 0 }

function build(P) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })

  /** Ember shutter: closed for two frames around `at`, when the scroll jumps. */
  const cut = (at, y) => {
    tl.fromTo(
      '#shutter',
      { scaleX: 0, transformOrigin: '100% 50%' },
      { scaleX: 1, duration: SHUTTER.close, ease: 'power3.in', immediateRender: false },
      at - STEP - SHUTTER.close,
    )
      .set(scroll, { site: y }, at)
      .fromTo(
        '#shutter',
        { scaleX: 1, transformOrigin: '0% 50%' },
        { scaleX: 0, duration: SHUTTER.open, ease: 'power3.out', immediateRender: false },
        at + STEP,
      )
  }

  // Starting state. Frame 0 is the thumbnail, so the old site is already there.
  gsap.set('#old', { ...FRAMED, opacity: 1 })
  gsap.set('#new', { scale: 1, x: 0, y: 0, borderRadius: 0 })
  gsap.set(['#tag-after', '.cap'], { opacity: 0 })
  gsap.set(['#tag-before', '#sign', '.cap:first-child'], { opacity: 1 })
  gsap.set('#phone', { scale: PHONE_SCALE, opacity: 0, y: 180 })
  gsap.set('.end-line, .chip', { opacity: 0, y: 26 })
  gsap.set('.end-title', { yPercent: 118 })

  tl.to('#progress', { scaleX: 1, duration: DURATION, ease: 'none' }, 0)

  /* BEFORE — the current site scrolls in its window. */
  tl.fromTo(
    '#old',
    { scale: 0.8, y: 62 },
    { scale: FRAMED.scale, y: FRAMED.y, duration: 0.9, ease: 'expo.out' },
    T.oldIn,
  ).to(
      '#old-img',
      { y: -OLD_TRAVEL, duration: T.oldScrollEnd - T.oldScrollStart, ease: 'sine.inOut' },
      T.oldScrollStart,
    )
    // Tension: it sinks back as the riser builds.
    .to('#old', { scale: 0.79, y: 74, duration: T.impact - T.riser, ease: 'power2.in' }, T.riser)
    .to(['#tag-before', '#sign'], { opacity: 0, duration: 0.25 }, T.curtainIn + 0.1)

  /* The hand-over — an ember curtain rises, then lifts off the new site. */
  tl.fromTo(
    '#curtain',
    { scaleY: 0, transformOrigin: '50% 100%' },
    { scaleY: 1, duration: T.impact - T.curtainIn, ease: 'expo.in' },
    T.curtainIn,
  )
    .set(['#old', '#cover'], { autoAlpha: 0 }, T.impact)
    // It rips away on the hit (fast start), and the picture pushes in behind it.
    .fromTo(
      '#curtain',
      { scaleY: 1, transformOrigin: '50% 0%' },
      { scaleY: 0, duration: 0.6, ease: 'expo.out', immediateRender: false },
      T.impact,
    )
    .fromTo(
      '#new',
      { scale: 1.07 },
      { scale: 1, duration: 1.3, ease: 'expo.out', immediateRender: false },
      T.impact,
    )

  /* AFTER — the live site. First full-bleed, then framed with captions. */
  tl.to(scroll, { site: P.heroEnd, duration: T.process - T.settle, ease: 'sine.inOut' }, T.settle)
    .to('#new', { ...FRAMED, duration: 0.8, ease: 'expo.inOut' }, T.settle)
    .to(['#tag-after', '#sign'], { opacity: 1, duration: 0.4 }, T.settle + AFTER_SETTLE)

  cut(T.process, P.process[0])
  tl.to(
    scroll,
    { site: P.process[1], duration: T.milestone - T.process - 0.3, ease: 'sine.inOut' },
    T.process + STEP,
  )

  cut(T.milestone, P.milestone[0])
  tl.to(
    scroll,
    { site: P.milestone[1], duration: T.footer - T.milestone - 0.35, ease: 'sine.inOut' },
    T.milestone + STEP,
  )

  cut(T.footer, P.footer[0])
  tl.to(
    scroll,
    { site: P.footer[1], duration: T.end - T.footer - 0.45, ease: 'power2.out' },
    T.footer + STEP,
  )

  /* Captions slide through the band. */
  for (const [i, caption] of CAPTIONS.entries()) {
    const el = `.cap:nth-child(${i + 1})`
    if (!caption.instant) {
      tl.fromTo(
        el,
        { opacity: 0, yPercent: 70 },
        { opacity: 1, yPercent: 0, duration: 0.5, ease: 'expo.out', immediateRender: false },
        caption.from,
      )
    }
    tl.to(el, { opacity: 0, yPercent: -70, duration: 0.28, ease: 'power2.in' }, caption.to - 0.3)
  }

  /* END CARD — the site docks beside a phone showing its mobile layout. */
  cut(T.end, 0)
  tl.to(['#tag-after', '#sign'], { opacity: 0, duration: 0.25 }, T.end - 0.3)
    .to('#new', { ...DOCKED, duration: 0.8, ease: 'expo.inOut' }, T.end)
    .to('#phone', { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' }, T.end + 0.3)
    .to(scroll, { mobile: P.mobile, duration: DURATION - T.end - 0.5, ease: 'sine.inOut' }, T.end + 0.5)
    .to('.end-eyebrow', { opacity: 1, y: 0, duration: 0.6 }, T.end + 0.3)
    .to('.end-title', { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.11 }, T.end + 0.38)
    .to('.stack', { opacity: 1, y: 0, duration: 0.6 }, T.chips[2] + 0.3)

  T.chips.forEach((at, i) => {
    tl.to(`.chip:nth-child(${i + 1})`, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' }, at)
  })

  // Make the timeline exactly as long as the film.
  tl.set({}, {}, DURATION)
  return tl
}

/* ── set-up and the per-frame hook ───────────────────────────────────── */

let master
let site
let mobile
const applied = { site: -1, mobile: -1 }

async function prepare() {
  if (!clock) throw new Error('No virtual clock — open this page through render.mjs.')

  for (const caption of CAPTIONS) {
    const p = document.createElement('p')
    p.className = 'cap'
    p.textContent = caption.text
    $('#caps').append(p)
  }
  noise($('#grain'))
  // Keeps the phone's iframe animating while it is still off-stage.
  gsap.set('#phone', { scale: PHONE_SCALE, opacity: 0.001 })

  await Promise.all([
    document.fonts.load('800 1em "Alexandria Variable"', 'صلب'),
    document.fonts.load('600 1em "Alexandria Variable"', 'صلب'),
    document.fonts.load('500 1em "IBM Plex Sans Arabic"', 'صلب'),
    document.fonts.load('500 1em "IBM Plex Mono"'),
    $('#old-img').decode(),
  ])

  // The end-card headline must fit its column next to the phone.
  const headline = $('#end-copy h1')
  const fits = () =>
    [...headline.querySelectorAll('.end-title')].every((line) => line.scrollWidth <= line.clientWidth)
  for (let size = 76; size > 40 && !fits(); size -= 2) headline.style.fontSize = `${size - 2}px`

  ;[site, mobile] = await Promise.all([connect($('#site')), connect($('#mobile'))])

  // Desktop site: stop its clock the moment its own opening begins, so the
  // preloader's lift and the hero intro play inside the film.
  const holdSite = (async () => {
    await until(() => site.app.introStarted.value, 'the site intro')
    site.clock.freeze()
    // The film's own curtain does the reveal; the site's loading screen would
    // be a second one behind it. Everything after it (the hero intro) is kept.
    site.w.document.querySelector('.fixed.inset-0.bg-ink.z-\\[100\\]')?.style.setProperty('display', 'none')
    await settle(site)
  })()

  // Phone: let the opening finish first; it appears already settled.
  const holdMobile = (async () => {
    await until(() => mobile.app.introStarted.value, 'the mobile intro')
    await sleep(3600)
    mobile.clock.freeze()
    await settle(mobile)
  })()

  await Promise.all([holdSite, holdMobile])

  // Where each scene starts and ends, read from the site's own scroll triggers.
  const { ScrollTrigger } = site.lib
  const pin = (name) => {
    const found = ScrollTrigger.getAll().find((st) => st.pin?.classList.contains(name))
    if (!found) throw new Error(`Pinned section .${name} not found`)
    return found
  }
  const along = (st, ratio) => Math.round(st.start + (st.end - st.start) * ratio)
  const process = pin('proc-pin')
  const milestone = pin('ms-pin')
  const max = ScrollTrigger.maxScroll(site.w)

  const viewport = site.w.innerHeight

  const P = {
    heroEnd: 200,
    process: [along(process, 0), along(process, 0.7)],
    milestone: [along(milestone, 0.04), along(milestone, 0.95)],
    // The wordmark fills over the last half-screen of scroll.
    footer: [max - Math.round(viewport * 0.74), max],
    mobile: 620,
  }

  master = build(P)
  return { positions: P, max, viewport, frames: Math.round(DURATION * FPS) }
}

/** Which process stage is highlighted — logged so the sound can tick on it. */
function activeStage() {
  const items = [...site.w.document.querySelectorAll('#process .proc-progress li')]
  return items.findIndex((li) => li.classList.contains('text-white'))
}
let stage = 0
const stageMarks = []
let landed = false

function applyScroll(child, key) {
  if (scroll[key] === applied[key]) return
  applied[key] = scroll[key]
  const smoother = child.app.smoother.value
  if (smoother) smoother.scrollTop(scroll[key])
  else child.w.scrollTo(0, scroll[key])
}

const ready = prepare()
ready.catch((error) => console.error('[film]', error))

window.__film = {
  ready,

  /** Freeze this page's clock and rewind. Returns the number of frames. */
  start() {
    clock.freeze()
    master.time(0, false)
    return Math.round(DURATION * FPS)
  },

  /** Put everything in the state of frame `i`; resolves when it is painted. */
  async frame(i) {
    const t = i * STEP
    master.time(t, false)
    applyScroll(site, 'site')
    applyScroll(mobile, 'mobile')

    clock.step(FRAME_MS)
    await clock.realFrames(1) // the iframes hear about the scroll

    if (t >= T.siteClock) site.clock.step(FRAME_MS)
    if (t >= T.end - 0.4) mobile.clock.step(FRAME_MS)
    await clock.realFrames(2) // layout + paint

    clock.seek()
    site.clock.seek()
    mobile.clock.seek()
    await clock.realFrames(1)

    if (t >= T.process && t < T.milestone) {
      const now = activeStage()
      if (now !== stage) stageMarks.push({ t: Number(t.toFixed(3)), stage: (stage = now) })
    }
    if (!landed && t >= T.milestone && t < T.footer) {
      const title = site.w.document.querySelector('.ms-title')
      if (title && Number(site.w.getComputedStyle(title).opacity) > 0.5) {
        landed = true
        stageMarks.push({ t: Number(t.toFixed(3)), stage: 'milestone headline' })
      }
    }
    return t
  },

  /** When each process stage lit up — copy into PROCESS_TICKS in cues.js. */
  get marks() {
    return stageMarks
  },
}
