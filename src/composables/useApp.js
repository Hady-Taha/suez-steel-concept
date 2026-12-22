import { ref, shallowRef } from 'vue'

/** True once the preloader starts lifting — the hero intro waits for it. */
export const introStarted = ref(false)

/** Product currently open in the detail drawer (or null). */
export const activeProduct = ref(null)

export const videoOpen = ref(false)

/** The ScrollSmoother instance, when smoothing is active. */
export const smoother = shallowRef(null)

export function scrollToTarget(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return
  if (smoother.value) smoother.value.scrollTo(el, true, 'top top')
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let locks = 0

/** Freeze / release page scrolling while an overlay is open. */
export function lockScroll(locked) {
  locks = Math.max(0, locks + (locked ? 1 : -1))
  const on = locks > 0
  smoother.value?.paused(on)
  document.documentElement.style.overflow = on ? 'hidden' : ''
}
