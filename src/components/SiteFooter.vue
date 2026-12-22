<script setup>
import { ref } from 'vue'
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

useGsap(root, ({ q }) => {
  const through = { trigger: root.value, start: 'top bottom', end: 'bottom bottom', scrub: true }

  // The footer is "uncovered": it holds still while the page above lifts off it.
  gsap.fromTo(q('.footer-inner'), { yPercent: -24 }, { yPercent: 0, ease: 'none', scrollTrigger: through })

  // The wordmark rises into place as the page runs out…
  gsap.from(q('.footer-word'), { yPercent: 55, ease: 'none', scrollTrigger: through })

  // …and the last stretch of scroll pours molten metal into it — the payoff
  // for reaching the end.
  gsap.fromTo(
    q('.footer-word-fill'),
    { clipPath: 'inset(100% 0% 0% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'bottom 150%', end: 'bottom bottom', scrub: 0.4 },
    },
  )
  gsap.fromTo(
    q('.footer-glow'),
    { opacity: 0 },
    {
      opacity: 1,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'bottom 150%', end: 'bottom bottom', scrub: 0.4 },
    },
  )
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
      <div class="footer-word relative select-none" aria-hidden="true">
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
.footer-type {
  --fs: clamp(4rem, 21vw, 30rem);
  white-space: nowrap;
  text-align: center;
  line-height: 0.92;
}

[dir='rtl'] .footer-type {
  --display-scale: 0.58;
  line-height: 1.3;
  padding-bottom: 0.3em;
}
</style>
