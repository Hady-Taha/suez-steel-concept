<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { useLocale } from '@/composables/useLocale'
import { activeProduct, lockScroll } from '@/composables/useApp'
import { assets } from '@/data/assets'
import { contact } from '@/data/content'
import IconArrow from '@/components/ui/IconArrow.vue'

const { t, dir } = useLocale()

const items = computed(() => t.value.products.items)
const index = computed(() => items.value.findIndex((p) => p.key === activeProduct.value))
const product = computed(() => (index.value >= 0 ? items.value[index.value] : null))
const closeBtn = ref(null)

const quoteHref = computed(() =>
  product.value
    ? `mailto:${contact.email}?subject=${encodeURIComponent(`${t.value.products.quote} — ${product.value.name}`)}`
    : '#',
)

function close() {
  activeProduct.value = null
}

function step(delta) {
  const n = items.value.length
  activeProduct.value = items.value[(index.value + delta + n) % n].key
}

function onKey(e) {
  if (!product.value) return
  if (e.key === 'Escape') close()
}

watch(
  () => !!product.value,
  async (isOpen) => {
    lockScroll(isOpen)
    if (isOpen) {
      await nextTick()
      closeBtn.value?.focus({ preventScroll: true })
    }
  },
)

function onEnter(el, done) {
  if (prefersReducedMotion()) return done()
  const panel = el.querySelector('.drawer-panel')
  gsap
    .timeline({ onComplete: done })
    .fromTo(el.querySelector('.drawer-backdrop'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' })
    .fromTo(panel, { xPercent: 100 * dir.value }, { xPercent: 0, duration: 0.95, ease: 'expo.out' }, 0)
    .from(el.querySelectorAll('.drawer-item'), { y: 36, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.25)
}

function onLeave(el, done) {
  if (prefersReducedMotion()) return done()
  gsap
    .timeline({ onComplete: done })
    .to(el.querySelector('.drawer-panel'), { xPercent: 100 * dir.value, duration: 0.6, ease: 'power3.in' })
    .to(el.querySelector('.drawer-backdrop'), { opacity: 0, duration: 0.4 }, 0.15)
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition :css="false" @enter="onEnter" @leave="onLeave">
    <div v-if="product" class="fixed inset-0 z-[70]" role="dialog" aria-modal="true" :aria-label="product.name">
      <div class="drawer-backdrop absolute inset-0 bg-ink/70 backdrop-blur-sm" @click="close"></div>

      <aside
        class="drawer-panel absolute inset-y-0 end-0 flex w-full max-w-[680px] flex-col overflow-y-auto overscroll-contain bg-paper text-ink"
      >
        <div class="sticky top-0 z-10 flex items-center justify-between border-b border-ink/10 bg-paper/95 px-6 py-4 backdrop-blur md:px-10">
          <p class="eyebrow text-ink/50" dir="ltr">
            {{ String(index + 1).padStart(2, '0') }} / {{ String(items.length).padStart(2, '0') }}
          </p>
          <div class="flex items-center gap-1">
            <button type="button" class="grid size-11 place-items-center transition-colors hover:text-ember-deep" aria-label="Previous" @click="step(-1)">
              <IconArrow class="rotate-180 rtl:rotate-0" />
            </button>
            <button type="button" class="grid size-11 place-items-center transition-colors hover:text-ember-deep" aria-label="Next" @click="step(1)">
              <IconArrow class="rtl:rotate-180" />
            </button>
            <button
              ref="closeBtn"
              type="button"
              class="ms-2 grid size-11 place-items-center bg-ink text-white transition-colors hover:bg-ember hover:text-ink"
              :aria-label="t.products.close"
              @click="close"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="size-4" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>
        </div>

        <div :key="product.key" class="flex-1 px-6 pb-10 pt-6 md:px-10">
          <div class="drawer-item relative aspect-[16/10] overflow-hidden bg-ink/10">
            <img :src="assets.products[product.key]" :alt="product.name" class="h-full w-full object-cover" />
            <span class="eyebrow absolute start-0 top-0 bg-ember px-3 py-2 text-ink">
              {{ product.chip }}
            </span>
          </div>

          <h2 class="drawer-item display mt-8 [--fs:clamp(2.6rem,6vw,4.5rem)]">{{ product.name }}</h2>
          <p class="drawer-item mt-5 text-lg leading-relaxed text-ink/75 rtl:leading-loose">{{ product.desc }}</p>

          <div class="drawer-item mt-10">
            <p class="eyebrow text-ember-deep">{{ t.products.specs }}</p>
            <dl class="mt-4 border-t border-ink/15">
              <div
                v-for="spec in product.specs"
                :key="spec.k"
                class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-ink/15 py-4"
              >
                <dt class="text-ink/55">{{ spec.k }}</dt>
                <dd class="font-medium">{{ spec.v }}</dd>
              </div>
            </dl>
          </div>

          <div class="drawer-item mt-10">
            <p class="eyebrow text-ember-deep">{{ product.listTitle }}</p>
            <ul class="mt-4 flex flex-wrap gap-2">
              <li
                v-for="entry in product.list"
                :key="entry"
                class="border border-ink/20 px-3 py-2 font-mono text-[0.8rem] rtl:text-[0.9rem]"
              >
                {{ entry }}
              </li>
            </ul>
          </div>

          <div class="drawer-item mt-12">
            <a :href="quoteHref" class="btn btn-ink">
              {{ t.products.quote }}
              <IconArrow class="btn-icon" />
            </a>
          </div>
        </div>
      </aside>
    </div>
  </Transition>
</template>
