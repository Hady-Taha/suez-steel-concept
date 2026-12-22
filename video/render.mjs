/**
 * Renders the film.
 *
 *   npm run dev            (in the project root — the site must be running)
 *   node render.mjs        (in this folder)
 *
 * Opens film.html in the Chrome already installed on this machine, drives it
 * one frame at a time on a virtual clock, photographs every frame, then joins
 * the frames with out/sound.wav into out/suez-steel-before-after.mp4.
 *
 * Options
 *   --preview [n]   save only every n-th frame (default 15), half size, no video
 *   --mux           skip the capture: join the frames already on disk with the
 *                   sound again (after changing sound.mjs only)
 *   --until <s>     stop after this many seconds of film (for a quick look)
 *   --crf <n>       video quality, lower is better and larger (default 21)
 *   --frames <dir>  where the frames go (default: the system temp folder)
 *   --url <url>     the film page (default http://localhost:5173/video/film.html)
 */
import { mkdir, rm, readFile, readdir, writeFile, access } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import os from 'node:os'
import puppeteer from 'puppeteer-core'
import { FPS } from './cues.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const flag = (name) => argv.includes(`--${name}`)
const option = (name, fallback) => {
  const i = argv.indexOf(`--${name}`)
  const value = i >= 0 ? argv[i + 1] : undefined
  return value && !value.startsWith('--') ? value : fallback
}

const CHROME =
  process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL = option('url', 'http://localhost:5173/video/film.html')
const PREVIEW = flag('preview') ? Number(option('preview', 15)) : 0
const MUX_ONLY = flag('mux')
const UNTIL = Number(option('until', 0))
const FRAMES = path.resolve(
  option('frames', path.join(os.tmpdir(), 'solbmisr-film', PREVIEW ? 'preview' : 'frames')),
)
const OUT = path.join(here, 'out')
const SOUND = path.join(OUT, 'sound.wav')
const VIDEO = path.join(OUT, 'suez-steel-before-after.mp4')
const SIZE = { width: 1920, height: 1080 }

const exists = (file) => access(file).then(() => true, () => false)
const name = (i) => path.join(FRAMES, `f_${String(i).padStart(5, '0')}.jpg`)

await mkdir(OUT, { recursive: true })

let total = 0

if (MUX_ONLY) {
  total = (await readdir(FRAMES)).filter((file) => /^f_\d+\.jpg$/.test(file)).length
  console.log(`re-using ${total} frames in ${FRAMES}`)
} else {
  await capture()
}

async function capture() {
  await rm(FRAMES, { recursive: true, force: true })
  await mkdir(FRAMES, { recursive: true })

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    defaultViewport: { ...SIZE, deviceScaleFactor: 1 },
    args: [
      '--hide-scrollbars',
      '--force-color-profile=srgb',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  })

  const started = Date.now()

  try {
    const page = await browser.newPage()
    page.on('pageerror', (error) => console.error('[page error]', error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') console.error('[page]', message.text())
    })

    await page.evaluateOnNewDocument(await readFile(path.join(here, 'clock.js'), 'utf8'))
    await page.goto(URL, { waitUntil: 'load', timeout: 60000 })

    const info = await page.evaluate(() => window.__film.ready)
    console.log('ready', JSON.stringify(info))

    total = await page.evaluate(() => window.__film.start())
    if (UNTIL) total = Math.min(total, Math.round(UNTIL * FPS))
    const cdp = await page.createCDPSession()

    for (let i = 0; i < total; i++) {
      await page.evaluate((frame) => window.__film.frame(frame), i)

      if (PREVIEW) {
        if (i % PREVIEW === 0) {
          await page.screenshot({
            path: name(i),
            type: 'jpeg',
            quality: 74,
            clip: { x: 0, y: 0, ...SIZE, scale: 0.5 },
          })
        }
      } else {
        // A full frame takes about a second here (software rendering), so the
        // whole film is 8–10 minutes of capture.
        const { data } = await cdp.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 96,
          optimizeForSpeed: true,
        })
        await writeFile(name(i), Buffer.from(data, 'base64'))
      }

      if (i % 90 === 0) process.stdout.write(`frame ${i} / ${total}\n`)
    }

    console.log('process stages lit at', JSON.stringify(await page.evaluate(() => window.__film.marks)))
  } finally {
    await browser.close()
  }

  console.log(`frames done in ${((Date.now() - started) / 1000).toFixed(1)} s → ${FRAMES}`)
}

if (!PREVIEW) {
  const withSound = await exists(SOUND)
  if (!withSound) console.warn('out/sound.wav not found — run `node sound.mjs` first. Encoding without sound.')

  const args = [
    '-y',
    '-framerate', String(FPS),
    '-i', path.join(FRAMES, 'f_%05d.jpg'),
    ...(withSound ? ['-i', SOUND] : []),
    '-frames:v', String(total),
    // Full-range JPEG frames → standard BT.709 video, so colours match the site.
    '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    // CRF 21 keeps the file small enough to send in a chat (the film grain is
    // expensive to encode); lower the number for a larger, cleaner master.
    '-c:v', 'libx264', '-preset', 'slow', '-crf', option('crf', '21'), '-profile:v', 'high',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    ...(withSound ? ['-c:a', 'aac', '-b:a', '256k'] : []),
    '-movflags', '+faststart',
    VIDEO,
  ]
  const result = spawnSync('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] })
  if (result.status !== 0) {
    console.error(String(result.stderr).split('\n').slice(-12).join('\n'))
    process.exit(1)
  }
  console.log(`video → ${VIDEO}`)
}
