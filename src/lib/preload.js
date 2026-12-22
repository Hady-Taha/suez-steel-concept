const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Make sure the faces a locale needs are loaded before text is split into
 * lines — otherwise line breaks are measured against a fallback font.
 */
export function loadFonts(locale) {
  if (!document.fonts?.load) return Promise.resolve()

  const jobs = [
    document.fonts.load('800 1em "Archivo Variable"'),
    document.fonts.load('400 1em "Archivo Variable"'),
    document.fonts.load('500 1em "IBM Plex Mono"'),
  ]

  if (locale === 'ar') {
    jobs.push(
      document.fonts.load('700 1em "Alexandria Variable"', 'صلب'),
      document.fonts.load('400 1em "IBM Plex Sans Arabic"', 'صلب'),
      document.fonts.load('600 1em "IBM Plex Sans Arabic"', 'صلب'),
    )
  }

  return Promise.race([Promise.allSettled(jobs), wait(3500)])
}

export function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = img.onerror = () => resolve()
    img.src = src
  })
}

/** Fonts + hero picture, capped so a slow network never traps the loader. */
export function preloadCritical(locale, heroSrc) {
  const fonts = loadFonts(locale)
  const all = Promise.race([Promise.all([fonts, loadImage(heroSrc)]), wait(5000)])
  return { fonts, all }
}
