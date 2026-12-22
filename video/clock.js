/**
 * Virtual clock — injected into every frame (the film page and the site
 * iframes inside it) before any other script runs.
 *
 * Until freeze() is called it does nothing: time is real. After freeze() the
 * page's time only moves when step(ms) is called, so each video frame can be
 * rendered for as long as it needs and still come out exactly 1/fps apart.
 * Covers Date.now, performance.now, requestAnimationFrame, timers, and CSS
 * animations / transitions (seeked through the Web Animations API).
 */
;(() => {
  if (window.__clock) return

  // Inside the film the site runs in an iframe: no scrollbar in the picture.
  if (window !== window.top) {
    const add = () => {
      const style = document.createElement('style')
      style.textContent =
        'html{scrollbar-width:none!important}html::-webkit-scrollbar{display:none!important}'
      document.documentElement.appendChild(style)
    }
    if (document.documentElement) add()
    else
      new MutationObserver((_, observer) => {
        if (!document.documentElement) return
        observer.disconnect()
        add()
      }).observe(document, { childList: true })
  }

  const perf = window.performance
  const realPerfNow = perf.now.bind(perf)
  const realDateNow = Date.now.bind(Date)
  const realRAF = window.requestAnimationFrame.bind(window)
  const realCAF = window.cancelAnimationFrame.bind(window)
  const realSetTimeout = window.setTimeout.bind(window)
  const realClearTimeout = window.clearTimeout.bind(window)
  const realSetInterval = window.setInterval.bind(window)
  const realClearInterval = window.clearInterval.bind(window)

  let frozen = false
  let vt = 0 // virtual performance.now()
  let dateOffset = 0 // Date.now() − performance.now()
  let seq = 1 << 28 // ids well away from the browser's own
  let rafs = new Map()
  const timers = new Map()
  const anims = new WeakMap()

  perf.now = () => (frozen ? vt : realPerfNow())
  Date.now = () => (frozen ? vt + dateOffset : realDateNow())

  window.requestAnimationFrame = (cb) => {
    if (!frozen) return realRAF(cb)
    rafs.set(++seq, cb)
    return seq
  }
  window.cancelAnimationFrame = (id) => {
    if (!rafs.delete(id)) realCAF(id)
  }

  window.setTimeout = (fn, ms, ...args) => {
    if (!frozen || typeof fn !== 'function') return realSetTimeout(fn, ms, ...args)
    timers.set(++seq, { at: vt + Math.max(0, Number(ms) || 0), fn, args })
    return seq
  }
  window.clearTimeout = (id) => {
    if (!timers.delete(id)) realClearTimeout(id)
  }
  window.setInterval = (fn, ms, ...args) => {
    if (!frozen || typeof fn !== 'function') return realSetInterval(fn, ms, ...args)
    const every = Math.max(1, Number(ms) || 0)
    timers.set(++seq, { at: vt + every, every, fn, args })
    return seq
  }
  window.clearInterval = (id) => {
    if (!timers.delete(id)) realClearInterval(id)
  }

  /** Hold every CSS animation / transition at the virtual time. */
  function seek(first) {
    if (!document.getAnimations) return
    for (const a of document.getAnimations()) {
      let t0 = anims.get(a)
      if (t0 === undefined) {
        // Already running when the clock froze → keep its position.
        // Started afterwards → it begins now.
        t0 = vt - (first ? Number(a.currentTime) || 0 : 0)
        anims.set(a, t0)
      }
      try {
        const t = vt - t0
        const end = a.effect?.getComputedTiming?.().endTime
        if (Number.isFinite(end) && t >= end) a.finish()
        else {
          a.pause()
          a.currentTime = t
        }
      } catch {
        /* an animation that cannot be seeked is left alone */
      }
    }
  }

  function run(fn, args) {
    try {
      fn(...args)
    } catch (e) {
      console.error('[clock]', e)
    }
  }

  window.__clock = {
    get frozen() {
      return frozen
    },
    get now() {
      return perf.now()
    },

    freeze() {
      if (frozen) return
      vt = realPerfNow()
      dateOffset = realDateNow() - vt
      frozen = true
      seek(true)
    },

    /** Advance virtual time: due timers first, then one animation frame. */
    step(ms) {
      if (!frozen) return
      vt += ms

      const due = [...timers].filter(([, t]) => t.at <= vt).sort((a, b) => a[1].at - b[1].at)
      for (const [id, t] of due) {
        if (!timers.has(id)) continue
        if (t.every) t.at += t.every
        else timers.delete(id)
        run(t.fn, t.args)
      }

      const queue = rafs
      rafs = new Map()
      for (const cb of queue.values()) run(cb, [vt])

      seek(false)
    },

    /** Pick up transitions that started since the last step. */
    seek: () => frozen && seek(false),

    /** Resolves after `n` real browser frames — lets layout and paint catch up. */
    realFrames(n = 1) {
      return new Promise((resolve) => {
        const tick = () => (--n <= 0 ? resolve() : realRAF(tick))
        realRAF(tick)
      })
    },
  }
})()
