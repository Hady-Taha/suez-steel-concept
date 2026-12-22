<script setup>
import { ref } from 'vue'
import { gsap, SplitText, revealUp } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import { assets } from '@/data/assets'
import SectionLabel from '@/components/ui/SectionLabel.vue'

const { t } = useLocale()
const root = ref(null)

useGsap(root, ({ q }) => {
  gsap.fromTo(
    q('.vis-img'),
    { yPercent: -10 },
    {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )

  // The statement is "poured": each word glows hot, then cools to white.
  const quote = q('.vis-quote')[0]
  SplitText.create(quote, {
    type: 'words',
    autoSplit: true,
    onSplit(self) {
      const cold = 'rgba(255,255,255,0.16)'
      gsap.set(self.words, { color: cold })
      return gsap.to(self.words, {
        keyframes: { color: [cold, '#ff5a1f', '#ffb347', '#ffffff'], easeEach: 'none' },
        ease: 'none',
        stagger: 0.12,
        scrollTrigger: { trigger: quote, start: 'top 82%', end: 'bottom 48%', scrub: true },
      })
    },
  })

  const pillars = q('.vis-pillar')
  revealUp(pillars, { stagger: 0.12 })
  gsap.from(q('.vis-rule'), {
    scaleX: 0,
    duration: 1.4,
    ease: 'expo.out',
    stagger: 0.12,
    scrollTrigger: { trigger: pillars[0], start: 'top 88%', once: true },
  })
})
</script>

<template>
  <section id="vision" ref="root" class="relative overflow-hidden bg-ink py-[clamp(6rem,13vw,12rem)] text-white">
    <div class="absolute inset-0" aria-hidden="true">
      <img
        :src="assets.vision"
        alt=""
        loading="lazy"
        class="vis-img absolute inset-x-0 -top-[15%] h-[130%] w-full object-cover opacity-45"
      />
      <div class="absolute inset-0 bg-linear-to-b from-ink via-ink/55 to-ink"></div>
    </div>

    <div class="container-x relative">
      <SectionLabel index="06" :text="t.vision.label" class="text-white/70" />

      <blockquote
        class="vis-quote mt-10 max-w-[30ch] font-display text-[clamp(1.9rem,4.7vw,4.9rem)] font-medium leading-[1.08] tracking-[-0.02em] md:mt-14 rtl:leading-[1.5]"
      >
        {{ t.vision.quote }}
      </blockquote>

      <div class="mt-16 grid gap-x-8 gap-y-10 sm:grid-cols-2 md:mt-24 lg:grid-cols-4">
        <div v-for="(pillar, i) in t.vision.pillars" :key="pillar.title" class="vis-pillar">
          <div class="vis-rule h-px origin-left bg-white/30 rtl:origin-right"></div>
          <p class="eyebrow mt-6 text-ember">0{{ i + 1 }}</p>
          <h3 class="display mt-4 [--fs:clamp(1.9rem,2.6vw,2.6rem)]">{{ pillar.title }}</h3>
          <p class="mt-3 max-w-[32ch] leading-relaxed text-white/65 rtl:leading-loose">{{ pillar.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
