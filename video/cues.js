/**
 * One timing sheet for the film — the picture (film.js) and the sound
 * (sound.mjs) both read it, so a cut and its sound effect cannot drift apart.
 * All times are in seconds. Cuts sit on 0.1 s steps, i.e. exactly on a frame.
 */
export const FPS = 30
export const DURATION = 15

export const T = {
  /** BEFORE — the current site, scrolling inside its window. */
  oldIn: 0,
  oldScrollStart: 0.5,
  oldScrollEnd: 2.8,

  /** The hand-over. */
  riser: 1.9, // tension starts building
  curtainIn: 2.8, // ember curtain rises over the old site
  impact: 3.3, // curtain rips away — the new site opens
  siteClock: 3.15, // the new site's own opening starts playing underneath

  /** AFTER — the new site. */
  settle: 4.9, // full-bleed shrinks into the window, captions appear
  process: 6.6, // cut: process section
  milestone: 9.0, // cut: Rolling Mill 3 opening
  milestoneLand: 10.0, // its headline lands (measured — render.mjs prints it)
  footer: 11.2, // cut: footer finale
  end: 12.4, // end card

  /** End card feature lines. */
  chips: [13.0, 13.25, 13.5],
}

/**
 * Stage changes inside the process scene (a tick each). Measured from the
 * picture: render.mjs prints "process stages lit at" after every render.
 */
export const PROCESS_TICKS = [7.23, 7.73, 8.3]

/** The ember shutter on each cut: time to close before it, to open after it. */
export const SHUTTER = { close: 0.2, open: 0.3 }
