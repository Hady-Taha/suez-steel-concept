<script setup>
import { ref } from 'vue'
import { gsap, ScrollTrigger, revealLines, revealUp } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import { activeProduct } from '@/composables/useApp'
import { assets } from '@/data/assets'
import SectionLabel from '@/components/ui/SectionLabel.vue'
import IconArrow from '@/components/ui/IconArrow.vue'

const { t } = useLocale()
const root = ref(null)

useGsap(root, ({ q }) => {
  revealLines(q('.prod-title')[0])
  revealUp(q('.prod-intro'))

  // Cards arrive in rows: whatever enters together animates together.
  const cards = q('.prod-card')
  gsap.set(cards, { y: 80, opacity: 0 })
  gsap.set(q('.prod-img'), { scale: 1.3 })

  ScrollTrigger.batch(cards, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.12 })
      gsap.to(
        batch.map((card) => card.querySelector('.prod-img')),
        { scale: 1, duration: 1.8, ease: 'expo.out', stagger: 0.12 },
      )
    },
  })
})
</script>

<template>
  <section id="products" ref="root" class="bg-bone py-[clamp(5rem,11vw,10rem)] text-ink">
    <div class="container-x">
      <div class="grid items-end gap-8 lg:grid-cols-12">
        <div class="lg:col-span-8">
          <SectionLabel index="04" :text="t.products.label" class="text-ink/70" />
          <h2 class="prod-title display mt-6 [--fs:clamp(2.5rem,6.4vw,6.5rem)]">
            {{ t.products.title }}
          </h2>
        </div>
        <p class="prod-intro text-lg leading-relaxed text-ink/70 lg:col-span-4 rtl:leading-loose">
          {{ t.products.intro }}
        </p>
      </div>

      <!-- Two-up even on phones: the whole range is in view after one swipe. -->
      <div class="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 md:mt-20 lg:grid-cols-3">
        <button
          v-for="(product, i) in t.products.items"
          :key="product.key"
          type="button"
          class="prod-card group flex flex-col items-stretch text-start"
          :aria-label="`${product.name} — ${t.products.view}`"
          :data-cursor="t.ui.view"
          @click="activeProduct = product.key"
        >
          <div class="relative aspect-[4/3] overflow-hidden bg-ink/10">
            <div class="h-full w-full transition-transform duration-[1200ms] ease-(--ease-expo) group-hover:scale-[1.06]">
              <img
                :src="assets.products[product.key]"
                :alt="product.name"
                loading="lazy"
                class="prod-img h-full w-full object-cover"
              />
            </div>
            <span class="eyebrow absolute start-0 top-0 bg-ink px-2 py-1.5 text-white max-sm:!text-[0.64rem] sm:px-3 sm:py-2">
              {{ product.chip }}
            </span>
            <span
              class="absolute bottom-0 end-0 grid size-10 translate-y-[110%] place-items-center bg-ember text-ink transition-transform duration-500 ease-(--ease-expo) group-hover:translate-y-0 group-focus-visible:translate-y-0 sm:size-14"
            >
              <IconArrow class="-rotate-45 rtl:-rotate-[135deg]" />
            </span>
          </div>

          <div class="mt-3 flex items-baseline justify-between gap-4 border-t border-ink/20 pt-3 sm:mt-5 sm:pt-4">
            <h3 class="display [--fs:clamp(1.3rem,5.6vw,1.9rem)] sm:[--fs:clamp(1.9rem,2.8vw,2.75rem)]">
              {{ product.name }}
            </h3>
            <span class="eyebrow hidden text-ink/40 sm:inline" dir="ltr">0{{ i + 1 }}</span>
          </div>
          <p class="mt-2 text-ink/65 max-sm:text-sm max-sm:leading-snug">{{ product.short }}</p>
          <span class="eyebrow mt-auto flex items-center gap-2 pt-3 text-ember-deep sm:pt-4">
            {{ t.products.view }}
            <IconArrow class="transition-transform duration-500 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
          </span>
        </button>
      </div>
    </div>
  </section>
</template>
