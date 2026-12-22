<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import { scrollToTarget, activeProduct } from '@/composables/useApp'
import { assets } from '@/data/assets'
import { contact } from '@/data/content'
import IconArrow from '@/components/ui/IconArrow.vue'
import EmberField from '@/components/ui/EmberField.vue'

const { t } = useLocale()
const root = ref(null)
const wordBox = ref(null)

/* The wordmark is one unbreakable line sized from the screen's width, with
   little room to spare. A phone that draws type larger than the page asked
   for (a big system font size, an in-app browser's text zoom, a wider
   fallback font) would push its end off the screen — so it is measured as it
   is really drawn, and shrunk to fit when it has to be. */
const TOO_WIDE = 0.97 // of the footer's width: past this it is fitted…
const FITTED = 0.94 // …to this, leaving a little air at each side

function fitWord() {
  const box = wordBox.value
  const line = box?.querySelector('.footer-type')
  if (!line || !box.clientWidth) return

  const fit = parseFloat(box.style.getPropertyValue('--fit')) || 1
  const drawn = document.createRange()
  drawn.selectNodeContents(line)
  const natural = drawn.getBoundingClientRect().width / fit
  if (!natural) return

  const width = box.clientWidth
  const next = natural > width * TOO_WIDE ? (width * FITTED) / natural : 1
  if (Math.abs(next - fit) > 0.005) box.style.setProperty('--fit', next.toFixed(3))
}

let wordObserver

onMounted(() => {
  fitWord()
  wordObserver = new ResizeObserver(fitWord)
  wordObserver.observe(wordBox.value)
  // A font arriving late changes the word's width without resizing its box.
  document.fonts?.addEventListener?.('loadingdone', fitWord)
})

onBeforeUnmount(() => {
  wordObserver?.disconnect()
  document.fonts?.removeEventListener?.('loadingdone', fitWord)
})

/* Nothing here may depend on reaching the exact end of the page. On a phone
   the footer is taller than the screen, and the browser's address bar changes
   the screen height mid-scroll, so the last few dozen pixels of the measured
   scroll range are often never reached. Every scrubbed range below therefore
   ends a little early. */
useGsap(root, ({ q, mm }) => {
  const footer = root.value
  const word = q('.footer-word')[0]
  const fill = q('.footer-word-fill')
  const glow = q('.footer-glow')

  // The footer is "uncovered": it holds back while the page above lifts off it.
  // The slide is over by the time the footer's top is a third of the way up the
  // screen, so on a tall (phone) footer the logo and intro are never left
  // clipped above its top edge.
  gsap.fromTo(
    q('.footer-inner'),
    { y: () => -Math.min(footer.offsetHeight * 0.24, window.innerHeight * 0.3) },
    {
      y: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: footer,
        start: 'top bottom',
        end: () => (footer.offsetHeight > window.innerHeight * 0.8 ? 'top 30%' : 'bottom 106%'),
        scrub: true,
        invalidateOnRefresh: true,
      },
    },
  )

  // The wordmark rises into place as the page runs out…
  gsap.from(word, {
    yPercent: 55,
    ease: 'none',
    scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom 106%', scrub: true },
  })

  // …and molten metal pours into it — the payoff for reaching the end.
  const from = { clipPath: 'inset(100% 0% 0% 0%)' }
  const to = { clipPath: 'inset(0% 0% 0% 0%)' }

  // Wide screens: the wordmark is tall, so the pour follows the scroll.
  mm.add('(min-width: 1024px)', () => {
    const pour = { trigger: footer, start: 'bottom 156%', end: 'bottom 106%', scrub: 0.4 }
    gsap.fromTo(fill, from, { ...to, ease: 'none', scrollTrigger: pour })
    gsap.fromTo(glow, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: pour })
  })

  // Phones: the wordmark is only a thumb's height, on screen for the last
  // sliver of scroll — too short to scrub. Pour it once, the moment it is
  // really in view (IntersectionObserver sees the live screen, address bar and all).
  mm.add('(max-width: 1023px)', () => {
    const pour = gsap
      .timeline({ paused: true })
      .fromTo(fill, from, { ...to, duration: 1.5, ease: 'power2.inOut' }, 0.1)
      .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 1.5, ease: 'power2.out' }, 0.1)

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) pour.play()
        // Scrolled back up past it: empty the mould so it pours again next time.
        else if (entry.boundingClientRect.top > 0) pour.pause(0)
      },
      { threshold: 0.55 },
    )
    seen.observe(word)

    return () => seen.disconnect()
  })
})
</script>

<template>
  <footer ref="root" class="relative overflow-hidden bg-ink text-white">
    <div class="footer-inner relative pt-[clamp(4rem,8vw,7rem)]">
      <!-- furnace light and sparks behind the wordmark -->
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[70%]" aria-hidden="true">
        <div
          class="footer-glow absolute inset-x-0 bottom-0 h-full bg-radial-[ellipse_70%_100%_at_50%_100%] from-ember/30 via-ember/5 to-transparent"
        ></div>
        <EmberField :count="56" class="absolute inset-0" />
      </div>

      <div class="container-x relative">
        <div class="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-8">
          <div class="col-span-2 lg:col-span-5">
            <img :src="assets.logo" alt="Suez Steel Co." loading="lazy" class="h-12 w-auto" />
            <p class="mt-6 max-w-sm leading-relaxed text-white/60 rtl:leading-loose">{{ t.footer.tagline }}</p>
            <img :src="assets.brandStrip" alt="Hadidna — from Solb Misr" loading="lazy" class="mt-8 h-20 w-auto md:h-24" />
          </div>

          <nav class="lg:col-span-2 lg:col-start-7" :aria-label="t.footer.explore">
            <p class="eyebrow text-white/40">{{ t.footer.explore }}</p>
            <ul class="mt-5 space-y-3">
              <li v-for="link in t.nav.links" :key="link.id">
                <button type="button" class="link-draw text-white/80 hover:text-white" @click="scrollToTarget(link.id)">
                  {{ link.label }}
                </button>
              </li>
            </ul>
          </nav>

          <div class="lg:col-span-2">
            <p class="eyebrow text-white/40">{{ t.footer.productsTitle }}</p>
            <ul class="mt-5 space-y-3">
              <li v-for="product in t.products.items" :key="product.key">
                <button type="button" class="link-draw text-start text-white/80 hover:text-white" @click="activeProduct = product.key">
                  {{ product.name }}
                </button>
              </li>
            </ul>
          </div>

          <div class="col-span-2 lg:col-span-2">
            <p class="eyebrow text-white/40">{{ t.footer.contactTitle }}</p>
            <ul class="mt-5 space-y-3 text-white/80">
              <li>
                <a :href="`mailto:${contact.email}`" class="link-draw hover:text-white" dir="ltr">{{ contact.email }}</a>
              </li>
              <li>
                <a :href="`tel:${contact.phones.sales[0].tel}`" class="link-draw hover:text-white" dir="ltr">
                  {{ contact.phones.sales[0].label }}
                </a>
              </li>
              <li class="whitespace-pre-line text-white/60">{{ t.contact.address }}</li>
            </ul>
          </div>
        </div>

        <div class="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-6 md:mt-16">
          <div>
            <p class="eyebrow text-white/45">{{ t.footer.rights }}</p>
            <!-- This is published as a proposal; say so where a visitor can read it. -->
            <p class="eyebrow mt-2 text-white/45">{{ t.footer.concept }}</p>
          </div>
          <button
            type="button"
            class="eyebrow group flex items-center gap-3 text-white/70 transition-colors hover:text-ember"
            @click="scrollToTarget('#top')"
          >
            {{ t.footer.top }}
            <IconArrow class="-rotate-90 transition-transform duration-500 group-hover:-translate-y-1" />
          </button>
        </div>
      </div>

      <!-- Two copies of the wordmark: a faint one, and a molten one poured over it. -->
      <div ref="wordBox" class="footer-word relative select-none" aria-hidden="true">
        <p class="footer-type display text-white/[0.07]">{{ t.footer.wordmark }}</p>
        <p
          class="footer-word-fill footer-type display absolute inset-0 bg-linear-to-t from-ember-deep via-ember to-glow bg-clip-text text-transparent"
        >
          {{ t.footer.wordmark }}
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* --fit is set by fitWord() when the line would be wider than the screen. */
.footer-type {
  --fs: clamp(2.5rem, 21vw, 30rem);
  font-size: calc(var(--fs) * var(--display-scale, 1) / var(--tz, 1) * var(--fit, 1));
  white-space: nowrap;
  text-align: center;
  line-height: 0.92;
}

[dir='rtl'] .footer-type {
  --display-scale: 0.58;
  line-height: 1.3;
  padding-bottom: 0.3em;
}

/* Phones: keep the word clear of the bottom edge and the gesture bar. */
@media (max-width: 1023px) {
  .footer-word {
    padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
  }
}
</style>
