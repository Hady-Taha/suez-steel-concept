<script setup>
import { ref } from 'vue'
import { gsap, scrubWords, revealUp, revealFrame, revealLines } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import { assets } from '@/data/assets'
import SectionLabel from '@/components/ui/SectionLabel.vue'

const { t } = useLocale()
const root = ref(null)

useGsap(root, ({ q }) => {
  scrubWords(q('.statement')[0])

  const frame = q('.about-frame')[0]
  revealFrame(frame)
  gsap.fromTo(
    q('.about-img'),
    { yPercent: -9 },
    {
      yPercent: 9,
      ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )

  revealUp(q('.about-copy > *'), { stagger: 0.14 })
  revealLines(q('.group-title')[0])
  revealUp(q('.group-card'), { stagger: 0.12, y: 70 })
})
</script>

<template>
  <section id="about" ref="root" class="bg-bone py-[clamp(5rem,11vw,10rem)] text-ink">
    <div class="container-x">
      <SectionLabel index="01" :text="t.about.label" class="text-ink/70" />

      <p
        class="statement mt-8 max-w-[26ch] font-display text-[clamp(1.7rem,4.3vw,4.4rem)] font-medium leading-[1.1] tracking-[-0.02em] md:mt-12 md:max-w-none rtl:leading-[1.55]"
      >
        {{ t.about.statement }}
      </p>

      <div class="mt-16 grid gap-10 md:mt-24 lg:grid-cols-12 lg:gap-8">
        <figure class="lg:col-span-7">
          <div class="about-frame relative aspect-[16/11] overflow-hidden bg-ink/10">
            <img
              :src="assets.about"
              :alt="t.about.caption"
              loading="lazy"
              class="about-img absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover"
            />
          </div>
          <figcaption class="eyebrow mt-4 flex items-center gap-3 text-ink/55">
            <span class="size-1.5 bg-ember" aria-hidden="true"></span>
            {{ t.about.caption }}
          </figcaption>
        </figure>

        <div
          class="about-copy flex flex-col justify-end gap-6 text-[1.05rem] leading-relaxed text-ink/75 lg:col-span-4 lg:col-start-9 rtl:leading-loose"
        >
          <p>{{ t.about.p1 }}</p>
          <p>{{ t.about.p2 }}</p>
        </div>
      </div>

      <!-- The group -->
      <div class="mt-24 md:mt-36">
        <h2 class="group-title display [--fs:clamp(2.4rem,6vw,6rem)]">{{ t.about.groupTitle }}</h2>

        <div class="mt-10 grid gap-5 md:mt-14 md:grid-cols-3">
          <article
            v-for="(item, i) in t.about.group"
            :key="item.key"
            class="group-card group relative flex bg-paper md:flex-col"
          >
            <!-- Phones: logo beside the copy, so three cards fit in one screen. -->
            <div class="relative w-[34%] shrink-0 overflow-hidden bg-white md:aspect-[5/4] md:w-auto">
              <img
                :src="assets.group[item.key]"
                :alt="item.name"
                loading="lazy"
                class="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-700 ease-(--ease-expo) group-hover:scale-105 md:p-6"
              />
              <span class="eyebrow absolute start-2 top-2 text-ink/40 md:start-5 md:top-5" dir="ltr">0{{ i + 1 }}</span>
            </div>
            <div class="flex flex-1 flex-col p-4 md:p-7">
              <p class="eyebrow text-ember-deep">{{ item.role }}</p>
              <h3 class="display mt-2 [--fs:1.6rem] md:mt-3 md:[--fs:2.25rem]">{{ item.name }}</h3>
              <p class="mt-2 leading-relaxed text-ink/70 max-md:text-[0.95rem] md:mt-4 rtl:leading-loose">{{ item.text }}</p>
            </div>
            <span
              class="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-ember transition-transform duration-700 ease-(--ease-expo) group-hover:scale-x-100 rtl:origin-right"
              aria-hidden="true"
            ></span>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
