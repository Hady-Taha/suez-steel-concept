import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText)

gsap.defaults({ ease: 'power3.out', duration: 1 })
ScrollTrigger.config({ ignoreMobileResize: true })

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Headline reveal: each line rises out of its own mask.
 * autoSplit re-splits on resize / late font loads, and returning the tween
 * from onSplit lets SplitText clean up the previous one.
 */
export function revealLines(target, vars = {}) {
  const { scrollTrigger, ...rest } = vars
  return SplitText.create(target, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 115,
        duration: 1.15,
        ease: 'expo.out',
        stagger: 0.09,
        scrollTrigger:
          scrollTrigger === false
            ? undefined
            : { trigger: target, start: 'top 88%', once: true, ...scrollTrigger },
        ...rest,
      })
    },
  })
}

/** Paragraph that "lights up" word by word as it crosses the viewport. */
export function scrubWords(target, vars = {}) {
  return SplitText.create(target, {
    type: 'words',
    autoSplit: true,
    onSplit(self) {
      return gsap.fromTo(
        self.words,
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: {
            trigger: target,
            start: 'top 82%',
            end: 'bottom 55%',
            scrub: true,
            ...vars,
          },
        },
      )
    },
  })
}

/** Fade-and-rise for groups of blocks. */
export function revealUp(targets, vars = {}) {
  const { scrollTrigger, ...rest } = vars
  const list = gsap.utils.toArray(targets)
  if (!list.length) return null
  return gsap.from(list, {
    y: 48,
    opacity: 0,
    duration: 1.1,
    ease: 'expo.out',
    stagger: 0.1,
    scrollTrigger: { trigger: list[0], start: 'top 88%', once: true, ...scrollTrigger },
    ...rest,
  })
}

/** Image frame wipes open while the picture settles from a slight zoom. */
export function revealFrame(frame, vars = {}) {
  const img = frame.querySelector('img')
  const tl = gsap.timeline({
    scrollTrigger: { trigger: frame, start: 'top 85%', once: true, ...vars },
  })
  tl.fromTo(
    frame,
    { clipPath: 'inset(100% 0% 0% 0%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' },
  )
  if (img) tl.from(img, { scale: 1.35, duration: 1.8, ease: 'expo.out' }, 0.15)
  return tl
}

export { gsap, ScrollTrigger, ScrollSmoother, SplitText }
