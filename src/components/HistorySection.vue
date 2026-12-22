<script setup>
import { ref, watch } from 'vue'
import { gsap, ScrollTrigger, revealLines, revealUp } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import SectionLabel from '@/components/ui/SectionLabel.vue'

const { t } = useLocale()
const root = ref(null)
const years = ref(null)
const active = ref(0)

useGsap(root, ({ q, mm }) => {
  revealLines(q('.hist-title')[0])
  revealUp(q('.hist-intro'))

  const list = q('.hist-list')[0]

  // The last entry whose top has crossed the reading line is the active year.
  // Recomputed from every trigger so a fast jump can never leave it stale.
  const triggers = []
  const sync = () => {
    let current = 0
    triggers.forEach((st, i) => {
      if (st.progress > 0) current = i
    })
    active.value = current
  }

  q('.hist-item').forEach((item) => {
    triggers.push(
      ScrollTrigger.create({
        trigger: item,
        start: 'top 58%',
        end: 'max',
        onEnter: sync,
        onLeaveBack: sync,
        onRefresh: sync,
      }),
    )
  })

  gsap.fromTo(
    q('.hist-fill'),
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: list, start: 'top 58%', end: 'bottom 58%', scrub: true },
    },
  )

  // Desktop: the heading and the big year stay put while the list scrolls by.
  mm.add('(min-width: 1024px)', () => {
    const left = q('.hist-left')[0]
    ScrollTrigger.create({
      trigger: list,
      start: 'top 118px',
      end: () => '+=' + Math.max(0, list.offsetHeight - left.offsetHeight),
      pin: left,
      pinSpacing: false,
      invalidateOnRefresh: true,
    })
  })
})

// Odometer: the column of years slides to the active one.
watch(active, (i) => {
  if (!years.value) return
  gsap.to(years.value, {
    yPercent: (-100 * i) / t.value.history.items.length,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: true,
  })
})
</script>

<template>
  <section id="story" ref="root" class="bg-paper py-[clamp(5rem,11vw,10rem)] text-ink">
    <div class="container-x grid gap-12 lg:grid-cols-12">
      <div class="lg:col-span-5">
        <div class="hist-left">
          <SectionLabel index="05" :text="t.history.label" class="text-ink/70" />
          <h2 class="hist-title display mt-6 [--fs:clamp(2.5rem,5.6vw,5.6rem)]">
            {{ t.history.title }}
          </h2>
          <p class="hist-intro mt-5 max-w-sm text-lg leading-relaxed text-ink/65 rtl:leading-loose">
            {{ t.history.intro }}
          </p>

          <div
            class="display mt-10 hidden h-[1em] overflow-hidden [--display-scale:1] [--fs:clamp(7rem,13.5vw,14rem)] !leading-none text-ember lg:block"
            aria-hidden="true"
          >
            <div ref="years">
              <div
                v-for="item in t.history.items"
                :key="item.year"
                class="h-[1em] tabular-nums"
              >
                {{ item.year }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ol class="hist-list relative lg:col-span-6 lg:col-start-7">
        <span class="absolute inset-y-0 start-0 w-px bg-ink/15" aria-hidden="true">
          <span
            class="hist-fill absolute inset-y-0 -start-px w-[3px] origin-top bg-ember"
            style="transform: scaleY(0)"
          ></span>
        </span>

        <li
          v-for="(item, i) in t.history.items"
          :key="item.year"
          class="hist-item relative py-8 ps-8 transition-opacity duration-700 md:py-10 md:ps-14"
          :class="i <= active ? 'opacity-100' : 'opacity-30'"
        >
          <span
            class="absolute start-0 top-[2.6rem] size-[11px] -translate-x-1/2 rotate-45 transition-colors duration-500 md:top-[3.2rem] rtl:translate-x-1/2"
            :class="i <= active ? 'bg-ember' : 'bg-ink/25'"
            aria-hidden="true"
          ></span>
          <p class="font-mono text-sm font-medium text-ember-deep">{{ item.year }}</p>
          <h3 class="display mt-3 [--fs:clamp(1.9rem,3.6vw,3.5rem)]">{{ item.title }}</h3>
          <p class="mt-3 max-w-[48ch] leading-relaxed text-ink/70 rtl:leading-loose">{{ item.text }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>
