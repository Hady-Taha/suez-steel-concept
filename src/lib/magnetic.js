import { gsap, prefersReducedMotion } from '@/lib/gsap'

const handlers = new WeakMap()

const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * v-magnetic — the element leans toward the cursor while it is over it and
 * springs back when it leaves. Pass a strength (0–1), default 0.3.
 *
 * Do not use it on an element whose transform GSAP already animates.
 */
export const vMagnetic = {
  mounted(el, binding) {
    if (prefersReducedMotion() || !finePointer()) return
    const strength = binding.value ?? 0.3

    const move = (e) => {
      const r = el.getBoundingClientRect()
      gsap.to(el, {
        x: (e.clientX - (r.left + r.width / 2)) * strength,
        y: (e.clientY - (r.top + r.height / 2)) * strength,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    }

    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' })
    }

    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    handlers.set(el, { move, leave })
  },

  unmounted(el) {
    const h = handlers.get(el)
    if (!h) return
    el.removeEventListener('pointermove', h.move)
    el.removeEventListener('pointerleave', h.leave)
    gsap.killTweensOf(el)
    handlers.delete(el)
  },
}
