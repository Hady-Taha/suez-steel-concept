import { onMounted, onBeforeUnmount } from 'vue'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

/**
 * Runs `setup` inside a gsap.context scoped to the component root, and
 * reverts everything (tweens, ScrollTriggers, pins, SplitText) on unmount.
 *
 * Every animation is written as a `from` / scrubbed tween, so with reduced
 * motion — where setup is skipped entirely — the page is simply static and
 * fully visible.
 */
export function useGsap(scope, setup) {
  let ctx

  onMounted(() => {
    if (prefersReducedMotion() || !scope.value) return
    ctx = gsap.context(() => {
      setup({
        root: scope.value,
        q: gsap.utils.selector(scope.value),
        mm: gsap.matchMedia(scope.value),
      })
    }, scope.value)
  })

  onBeforeUnmount(() => ctx?.revert())
}
