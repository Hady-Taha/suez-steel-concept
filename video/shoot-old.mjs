/**
 * Photographs the current public site for the "before" half of the film.
 *
 *   node shoot-old.mjs
 *
 * Uses the Chrome already installed on this machine (no browser download).
 * Writes assets/old-<name>.jpg — one tall page and one first-screen shot each.
 */
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const here = path.dirname(fileURLToPath(import.meta.url))
const out = path.join(here, 'assets')

const CHROME =
  process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

const PAGES = [
  { name: 'ar', url: 'https://solbmisr.com/ar/' },
  { name: 'en', url: 'https://solbmisr.com/en/' },
]

const VIEW = { width: 1440, height: 810, deviceScaleFactor: 1.5 }
/** Tall enough for the scroll in the film; the whole page is not needed. */
const MAX_HEIGHT = 4200

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

await mkdir(out, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--hide-scrollbars', '--lang=ar-EG'],
})

try {
  for (const { name, url } of PAGES) {
    const page = await browser.newPage()
    await page.setViewport(VIEW)

    const res = await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }).catch((e) => e)
    const status = res?.status?.() ?? String(res)

    // Walk down the page once so lazy pictures load, then come back up.
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < Math.min(height, MAX_HEIGHT + 900); y += 600) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await sleep(250)
    }
    await page.evaluate(() => window.scrollTo(0, 0))
    await sleep(1200)

    await page.screenshot({ path: path.join(out, `old-${name}-top.jpg`), type: 'jpeg', quality: 90 })
    await page.screenshot({
      path: path.join(out, `old-${name}.jpg`),
      type: 'jpeg',
      quality: 88,
      clip: { x: 0, y: 0, width: VIEW.width, height: Math.min(height, MAX_HEIGHT) },
      captureBeyondViewport: true,
    })

    console.log(
      JSON.stringify({ name, status, final: page.url(), title: await page.title(), height }),
    )
    await page.close()
  }
} finally {
  await browser.close()
}
