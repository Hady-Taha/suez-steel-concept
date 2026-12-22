<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { assets } from '@/data/assets'

const props = defineProps({
  /** Resolves when fonts and the hero picture are ready. */
  ready: { type: Promise, required: true },
})
const emit = defineEmits(['reveal', 'done'])

const root = ref(null)
const inner = ref(null)
const bar = ref(null)
const count = ref(0)

let ctx

onMounted(() => {
  if (prefersReducedMotion()) {
    props.ready.then(() => {
      emit('reveal')
      emit('done')
    })
    return
  }

  ctx = gsap.context(() => {
    const state = { v: 0 }

    const counting = gsap.timeline()
    counting
      .to(state, {
        v: 100,
        duration: 2.1,
        ease: 'power2.inOut',
        onUpdate: () => (count.value = Math.round(state.v)),
      })
      .to(bar.value, { scaleX: 1, duration: 2.1, ease: 'power2.inOut' }, 0)

    Promise.all([counting.then(), props.ready]).then(() => {
      gsap
        .timeline({ onComplete: () => emit('done') })
        .to(inner.value, { yPercent: -30, opacity: 0, duration: 0.55, ease: 'power3.in' })
        .add(() => emit('reveal'))
        .to(root.value, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' })
    })
  }, root.value)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div
    ref="root"
    class="fixed inset-0 z-[100] bg-ink text-white"
    style="clip-path: inset(0% 0% 0% 0%)"
    role="status"
    aria-label="Loading"
  >
    <div ref="inner" class="container-x flex h-full flex-col justify-between py-8 md:py-10">
      <div class="flex items-start justify-between">
        <img :src="assets.logo" alt="Suez Steel Co." class="h-10 w-auto md:h-12" />
        <span class="eyebrow text-steel" dir="ltr">Suez · Egypt</span>
      </div>

      <div class="flex items-end justify-between">
        <span class="eyebrow text-steel" dir="ltr">Est. 1997</span>
        <span
          class="display [--fs:clamp(6rem,22vw,20rem)] leading-[0.8] tabular-nums text-white"
          dir="ltr"
        >
          {{ String(count).padStart(3, '0') }}
        </span>
      </div>
    </div>

    <div class="absolute inset-x-0 bottom-0 h-1 bg-white/10">
      <div ref="bar" class="h-full origin-left bg-ember" style="transform: scaleX(0)"></div>
    </div>
  </div>
</template>
