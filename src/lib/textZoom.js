/**
 * Android in-app browsers (Messenger, Facebook, Telegram…) enlarge every font
 * by the phone's "font size" setting — 115%, 130%, more — while widths and
 * spacing stay as they are. Reading text should follow that preference.
 * Display type must not: it is sized against the screen width, so enlarging
 * it pushes headlines off the edge of the screen.
 *
 * This measures the enlargement and publishes it as --tz on <html>;
 * `.display` divides by it (src/style.css). Where the browser leaves text
 * alone, it is simply 1.
 *
 * The measurement is a guess at what the browser does, so nothing may rely on
 * it alone: whatever must fit the screen also measures itself (the footer
 * wordmark, the pinned milestone scene).
 */
export function applyTextZoom() {
  // An ordinary block in the page's flow, so it is treated like any other
  // text; it has no height of its own and is gone again at once.
  const holder = document.createElement('div')
  holder.setAttribute('aria-hidden', 'true')
  holder.style.cssText = 'height:0;overflow:hidden;visibility:hidden;margin:0;padding:0;border:0'

  // One line of 100px type with line-height 1 is exactly as tall as the font
  // size the browser really used.
  const line = document.createElement('div')
  line.textContent = 'M'
  line.style.cssText = 'margin:0;padding:0;border:0;white-space:nowrap;font:400 100px/1 sans-serif'

  holder.appendChild(line)
  document.body.appendChild(holder)
  const zoom = line.getBoundingClientRect().height / 100
  holder.remove()

  const real = Number.isFinite(zoom) && zoom > 0.5 && zoom < 3 && Math.abs(zoom - 1) > 0.04
  document.documentElement.style.setProperty('--tz', real ? zoom.toFixed(3) : '1')
  return real ? zoom : 1
}
