<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { introStarted, scrollToTarget, lockScroll } from '@/composables/useApp'
import { assets } from '@/data/assets'
import IconArrow from '@/components/ui/IconArrow.vue'
import { vMagnetic } from '@/lib/magnetic'

const { t, toggleLocale } = useLocale()

const scrolled = ref(false)
const hidden = ref(false)
const open = ref(false)

let lastY = 0

function onScroll() {
  const y = window.scrollY
  scrolled.value = y > 60
  // Tuck the bar away while reading down, bring it back on the way up.
  if (Math.abs(y - lastY) > 6) {
    hidden.value = y > lastY && y > 520 && !open.value
    lastY = y
  }
}

function go(id) {
  if (open.value) toggleMenu(false)
  // Let the menu release the scroll lock before travelling.
  requestAnimationFrame(() => scrollToTarget(id))
}

function toggleMenu(next = !open.value) {
  if (next === open.value) return
  open.value = next
  lockScroll(next)
}

function switchLanguage() {
  if (open.value) toggleMenu(false)
  toggleLocale()
}

function onKey(e) {
  if (e.key === 'Escape' && open.value) toggleMenu(false)
}

watch(open, (v) => v && (hidden.value = false))

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-[translate,opacity] duration-700 ease-(--ease-expo)"
    :class="[
      introStarted ? 'opacity-100' : 'pointer-events-none opacity-0',
      hidden ? '-translate-y-full' : 'translate-y-0',
    ]"
  >
    <div
      class="absolute inset-0 border-b transition-[background-color,border-color,backdrop-filter] duration-500"
      :class="
        scrolled && !open
          ? 'border-white/10 bg-ink/80 backdrop-blur-xl'
          : 'border-transparent bg-transparent'
      "
    ></div>

    <div class="container-x relative flex h-[76px] items-center justify-between gap-6">
      <button type="button" class="shrink-0" aria-label="Suez Steel — top" @click="go('#top')">
        <img :src="assets.logo" alt="Suez Steel Co." class="h-9 w-auto md:h-10" />
      </button>

      <nav class="hidden items-center gap-6 lg:flex xl:gap-9" aria-label="Primary">
        <button
          v-for="link in t.nav.links"
          :key="link.id"
          type="button"
          class="eyebrow link-draw whitespace-nowrap pb-1 text-white/75 transition-colors hover:text-white"
          @click="go(link.id)"
        >
          {{ link.label }}
        </button>
      </nav>

      <div class="flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          class="eyebrow flex h-11 items-center gap-2 px-3 text-white/80 transition-colors hover:text-ember"
          @click="switchLanguage"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="size-4" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" />
          </svg>
          <span>{{ t.nav.lang }}</span>
        </button>

        <button v-magnetic="0.25" type="button" class="btn btn-ember hidden !py-3 lg:inline-flex" @click="go('#contact')">
          {{ t.nav.cta }}
          <IconArrow class="btn-icon" />
        </button>

        <button
          type="button"
          class="relative grid size-11 place-items-center lg:hidden"
          :aria-label="open ? t.nav.close : t.nav.menu"
          :aria-expanded="open"
          @click="toggleMenu()"
        >
          <span
            class="absolute h-[2px] w-6 bg-white transition-transform duration-500 ease-(--ease-expo)"
            :class="open ? 'rotate-45' : '-translate-y-[5px]'"
          ></span>
          <span
            class="absolute h-[2px] w-6 bg-white transition-transform duration-500 ease-(--ease-expo)"
            :class="open ? '-rotate-45' : 'translate-y-[5px]'"
          ></span>
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile menu -->
  <div
    class="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-ink transition-[clip-path] duration-700 ease-(--ease-expo) lg:hidden"
    :class="open ? 'pointer-events-auto' : 'pointer-events-none'"
    :style="{ clipPath: open ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }"
    :aria-hidden="!open"
  >
    <!-- min-h, not h: on a short screen the list scrolls instead of losing its last button -->
    <div class="container-x flex min-h-full flex-col justify-between gap-8 pb-10 pt-28">
      <nav class="flex flex-col" aria-label="Mobile">
        <button
          v-for="(link, i) in t.nav.links"
          :key="link.id"
          type="button"
          class="group flex items-baseline gap-4 border-b border-white/10 py-4 text-start"
          :tabindex="open ? 0 : -1"
          @click="go(link.id)"
        >
          <span class="eyebrow text-ember" dir="ltr">0{{ i + 1 }}</span>
          <span
            class="display block [--fs:clamp(2.4rem,11vw,4rem)] text-white transition-[translate,opacity] duration-700 ease-(--ease-expo)"
            :class="open ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'"
            :style="{ transitionDelay: open ? `${120 + i * 60}ms` : '0ms' }"
          >
            {{ link.label }}
          </span>
        </button>
      </nav>

      <button type="button" class="btn btn-ember self-start" :tabindex="open ? 0 : -1" @click="go('#contact')">
        {{ t.nav.cta }}
        <IconArrow class="btn-icon" />
      </button>
    </div>
  </div>
</template>
