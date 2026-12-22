<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '@/lib/gsap'
import { useLocale } from '@/composables/useLocale'
import { introStarted } from '@/composables/useApp'

/**
 * Phones and tablets only: a small tag in the corner that names the current
 * chapter while the page is being scrolled ("04 Products / 08"), then fades.
 * It tells the reader where they are and how little is left.
 */
const { t } = useLocale()

const chapters = computed(() => [
  { id: '#about', num: '01', label: t.value.about.label },
  { id: '#capacity', num: '02', label: t.value.capacity.label },
  { id: '#process', num: '03', label: t.value.process.label },
  { id: '#products', num: '04', label: t.value.products.label },
  { id: '#milestone', num: '◆', label: t.value.milestone.label },
  { id: '#story', num: '05', label: t.value.history.label },
  { id: '#vision', num: '06', label: t.value.vision.label },
  { id: '#certificates', num: '07', label: t.value.certs.label },
  { id: '#contact', num: '08', label: t.value.contact.label },
])

const total = computed(() => chapters.value.filter((c) => c.num !== '◆').length)

const active = ref(-1)
const atEnd = ref(false)
const moving = ref(false)

const shown = computed(() => introStarted.value && active.value >= 0 && !atEnd.value && moving.value)

const narrow = window.matchMedia('(max-width: 1023px)')

let els = []
let footer = null
let frame = 0
let lastY = -1
let idle = 0

function measure() {
  // Sections are re-mounted on a language switch, so look them up again then.
  if (!els.length || !els[0].isConnected) {
    els = chapters.value.map((c) => document.querySelector(c.id)).filter(Boolean)
    footer = document.querySelector('footer')
    if (els.length !== chapters.value.length) {
      els = []
      return
    }
  }

  const mid = window.innerHeight * 0.5
  let index = -1
  for (let i = 0; i < els.length; i++) {
    if (els[i].getBoundingClientRect().top <= mid) index = i
  }
  active.value = index
  atEnd.value = !!footer && footer.getBoundingClientRect().top <= window.innerHeight * 0.6
}

function tick() {
  if (!narrow.matches || ++frame % 4) return
  measure()

  const y = window.scrollY
  if (y === lastY) return
  if (lastY >= 0) {
    moving.value = true
    clearTimeout(idle)
    idle = setTimeout(() => (moving.value = false), 1500)
  }
  lastY = y
}

onMounted(() => gsap.ticker.add(tick))

onBeforeUnmount(() => {
  gsap.ticker.remove(tick)
  clearTimeout(idle)
})
</script>

<template>
  <div
    class="pointer-events-none fixed bottom-4 start-4 z-[45] transition-[opacity,translate] duration-500 ease-(--ease-expo) lg:hidden"
    :class="shown ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'"
    aria-hidden="true"
  >
    <p
      v-if="active >= 0"
      class="eyebrow flex h-9 items-center gap-2.5 border border-white/10 bg-ink/90 pe-3.5 ps-1.5 text-white backdrop-blur-md"
    >
      <span class="grid h-6 min-w-7 place-items-center bg-ember px-1.5 text-ink" dir="ltr">
        {{ chapters[active].num }}
      </span>
      <span>{{ chapters[active].label }}</span>
      <span class="text-white/40" dir="ltr">/ 0{{ total }}</span>
    </p>
  </div>
</template>
