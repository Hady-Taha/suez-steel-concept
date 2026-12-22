<script setup>
import { ref } from 'vue'
import { gsap, revealLines, revealUp } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import SectionLabel from '@/components/ui/SectionLabel.vue'

const { t } = useLocale()
const root = ref(null)

// Bars compare each stage against the largest one (rolling, 2.2M t).
const MAX_TONS = 2_200_000
const tons = (item) => item.value * (item.decimals ? 1_000_000 : 1_000)
const share = (item) => Math.max(0.06, tons(item) / MAX_TONS)

useGsap(root, ({ q }) => {
  revealLines(q('.cap-title')[0])

  const grid = q('.cap-grid')[0]
  revealUp(q('.cap-item'), { stagger: 0.12, scrollTrigger: { trigger: grid, start: 'top 82%' } })

  q('.cap-num').forEach((el, i) => {
    const end = Number(el.dataset.value)
    const decimals = Number(el.dataset.decimals)
    const state = { v: 0 }
    el.textContent = (0).toFixed(decimals)

    gsap.to(state, {
      v: end,
      duration: 2.2,
      delay: i * 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: grid, start: 'top 82%', once: true },
      onUpdate: () => (el.textContent = state.v.toFixed(decimals)),
    })
  })

  gsap.from(q('.cap-bar'), {
    scaleX: 0,
    duration: 1.8,
    ease: 'expo.out',
    stagger: 0.12,
    scrollTrigger: { trigger: grid, start: 'top 82%', once: true },
  })

  gsap.to(q('.cap-glow'), {
    yPercent: -25,
    ease: 'none',
    scrollTrigger: { trigger: root.value, start: 'top bottom', end: 'bottom top', scrub: true },
  })
})
</script>

<template>
  <section id="capacity" ref="root" class="relative overflow-hidden bg-ink py-[clamp(5rem,11vw,10rem)] text-white">
    <!-- furnace glow -->
    <div
      class="cap-glow pointer-events-none absolute -bottom-1/2 start-1/2 h-[90%] w-[120%] -translate-x-1/2 rounded-[100%] opacity-70 blur-3xl rtl:translate-x-1/2"
      style="background: radial-gradient(closest-side, rgb(255 90 31 / 0.34), rgb(255 90 31 / 0.08) 55%, transparent)"
      aria-hidden="true"
    ></div>

    <div class="container-x relative">
      <SectionLabel index="02" :text="t.capacity.label" class="text-white/70" />
      <h2 class="cap-title display mt-8 max-w-[24ch] [--fs:clamp(2.5rem,6.4vw,6.5rem)]">
        {{ t.capacity.title }}
      </h2>

      <!-- Column rules: every cell has a start border; the first column's is
           pushed outside this clipping wrapper by the grid's negative margin. -->
      <div class="mt-14 overflow-hidden md:mt-20">
      <div class="cap-grid grid sm:-mx-7 sm:grid-cols-2 xl:-mx-8 xl:grid-cols-4">
        <div
          v-for="(item, i) in t.capacity.items"
          :key="item.title"
          class="cap-item border-t border-white/15 py-8 sm:border-s sm:px-7 xl:px-8"
        >
          <p class="eyebrow flex justify-between text-white/50">
            <span>{{ item.title }}</span>
            <span dir="ltr">0{{ i + 1 }}</span>
          </p>

          <p class="mt-8 flex items-baseline gap-2">
            <span
              class="cap-num display [--fs:clamp(4.5rem,8.5vw,8.5rem)] !leading-[0.85] tabular-nums"
              dir="ltr"
              :data-value="item.value"
              :data-decimals="item.decimals"
            >
              {{ item.value.toFixed(item.decimals) }}
            </span>
            <span class="display [--fs:clamp(1.6rem,2.6vw,2.6rem)] text-ember">{{ item.suffix }}</span>
          </p>
          <p class="eyebrow mt-3 text-white/60">{{ t.capacity.unit }}</p>

          <div class="mt-7 h-[3px] bg-white/10">
            <div
              class="cap-bar h-full origin-left bg-ember rtl:origin-right"
              :style="{ width: share(item) * 100 + '%' }"
            ></div>
          </div>

          <p class="mt-6 max-w-[32ch] text-[0.95rem] leading-relaxed text-white/65 rtl:leading-loose">
            {{ item.note }}
          </p>
        </div>
      </div>
      </div>

      <p class="eyebrow mt-10 flex items-center gap-3 text-white/45">
        <span class="size-1.5 bg-ember" aria-hidden="true"></span>
        {{ t.capacity.foot }}
      </p>
    </div>
  </section>
</template>
