<script setup>
import { ref, computed } from 'vue'
import { gsap } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'

const { t, dir } = useLocale()
const root = ref(null)

// Repeat the list so the rows stay full while they travel.
const items = computed(() => [...t.value.marquee, ...t.value.marquee, ...t.value.marquee])

useGsap(root, ({ q }) => {
  const d = dir.value
  const scrollTrigger = { trigger: root.value, start: 'top bottom', end: 'bottom top', scrub: 0.6 }

  gsap.fromTo(q('.row-a'), { xPercent: 0 }, { xPercent: -22 * d, ease: 'none', scrollTrigger })
  gsap.fromTo(q('.row-b'), { xPercent: -22 * d }, { xPercent: 0, ease: 'none', scrollTrigger })
})
</script>

<template>
  <div ref="root" class="overflow-hidden bg-ink py-10 md:py-16" aria-hidden="true">
    <div
      v-for="row in ['row-a', 'row-b']"
      :key="row"
      class="display flex w-max items-center whitespace-nowrap [--fs:clamp(3rem,9.5vw,9rem)] leading-[1.02] rtl:leading-[1.5]"
      :class="row"
    >
      <template v-for="(item, i) in items" :key="row + i">
        <span :class="(i + (row === 'row-b' ? 1 : 0)) % 2 ? 'text-outline' : 'text-white'">{{ item }}</span>
        <span class="mx-[0.28em] inline-block size-[0.16em] rotate-45 bg-ember"></span>
      </template>
    </div>
  </div>
</template>
