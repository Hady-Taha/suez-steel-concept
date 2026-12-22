<script setup>
import { ref } from 'vue'
import { gsap, revealLines, revealUp, revealFrame } from '@/lib/gsap'
import { STAGE, NOT_STAGE } from '@/lib/media'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import { scrollToTarget } from '@/composables/useApp'
import { assets } from '@/data/assets'
import SectionLabel from '@/components/ui/SectionLabel.vue'
import IconArrow from '@/components/ui/IconArrow.vue'

const { t, dir } = useLocale()
const root = ref(null)
const active = ref(0)

const pad = (n) => String(n).padStart(2, '0')

useGsap(root, ({ q, mm }) => {
  const d = dir.value
  const count = t.value.process.steps.length

  revealLines(q('.proc-title')[0])

  // Wide, tall-enough screens: the section pins and the stages travel sideways.
  // The layout below switches on the same condition ("stage:" classes).
  mm.add(STAGE, () => {
    const track = q('.proc-track')[0]
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
    // The stages travel faster than the wheel, so five of them never drag.
    const SCROLL_RATIO = 0.62

    gsap
      .timeline({
        scrollTrigger: {
          trigger: q('.proc-pin')[0],
          pin: true,
          start: 'top top',
          end: () => '+=' + distance() * SCROLL_RATIO,
          scrub: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate(self) {
            const i = Math.min(count - 1, Math.round(self.progress * (count - 1)))
            if (i !== active.value) active.value = i
          },
        },
      })
      .to(track, { x: () => -distance() * d, ease: 'none' }, 0)
      .fromTo(q('.proc-img'), { xPercent: -7 * d }, { xPercent: 7 * d, ease: 'none' }, 0)
      .fromTo(q('.proc-fill'), { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
  })

  // Everything else: a plain vertical sequence with reveals.
  mm.add(NOT_STAGE, () => {
    q('.proc-panel').forEach((panel) => {
      revealFrame(panel.querySelector('.proc-frame'))
      revealUp(panel.querySelectorAll('.proc-copy > *'), { stagger: 0.08 })
    })
  })
})
</script>

<template>
  <section id="process" ref="root" class="process bg-coal text-white">
    <div class="proc-pin flex flex-col overflow-hidden pb-[clamp(4rem,10vw,6rem)] stage:h-screen stage:pb-0">
      <div class="proc-head container-x flex items-end justify-between gap-8 pt-[clamp(5rem,11vw,7rem)] stage:pt-24">
        <div>
          <SectionLabel index="03" :text="t.process.label" class="text-white/70" />
          <h2 class="proc-title display mt-5 [--fs:clamp(2.4rem,4.8vw,4.8rem)]">
            {{ t.process.title }}
          </h2>
        </div>
        <p class="eyebrow hidden items-center gap-3 pb-2 text-white/50 stage:flex">
          {{ t.process.hint }}
          <IconArrow class="rtl:-scale-x-100" />
        </p>
      </div>

      <div class="proc-stage mt-10 stage:mt-8 stage:min-h-0 stage:flex-1">
        <div class="proc-track flex flex-col gap-16 px-(--pad) stage:h-full stage:w-max stage:flex-row stage:gap-0 stage:pe-0">
          <article
            v-for="(step, i) in t.process.steps"
            :key="step.key"
            class="proc-panel grid gap-6 md:grid-cols-[1.15fr_1fr] md:gap-10 stage:h-full stage:w-(--w) stage:shrink-0 stage:pe-[5vw]"
          >
            <div class="proc-frame relative aspect-[4/3] overflow-hidden bg-graphite stage:aspect-auto stage:h-full">
              <img
                :src="assets.process[step.key]"
                :alt="step.title"
                loading="lazy"
                class="proc-img absolute inset-y-0 -left-[10%] h-full w-[120%] max-w-none object-cover"
              />
              <div class="absolute inset-0 bg-linear-to-t from-ink/75 via-transparent to-transparent"></div>
              <span
                class="proc-number display absolute bottom-3 start-5 [--fs:clamp(4.5rem,9vw,9rem)] !leading-[0.9] text-white"
                dir="ltr"
              >
                {{ pad(i + 1) }}
              </span>
            </div>

            <div class="proc-copy flex flex-col justify-center">
              <p class="eyebrow text-ember" dir="ltr">{{ pad(i + 1) }} / {{ pad(t.process.steps.length) }}</p>
              <h3 class="proc-step-title display mt-4 [--fs:clamp(2rem,3.5vw,3.7rem)]">{{ step.title }}</h3>
              <p class="proc-text mt-5 max-w-[46ch] leading-relaxed text-white/70 rtl:leading-loose">
                {{ step.text }}
              </p>
              <dl class="proc-facts mt-7 grid grid-cols-2 gap-6 border-t border-white/15 pt-5">
                <div v-for="fact in step.facts" :key="fact.k">
                  <dt class="eyebrow text-white/45">{{ fact.k }}</dt>
                  <dd class="mt-2 font-display text-lg font-semibold text-white xl:text-xl">{{ fact.v }}</dd>
                </div>
              </dl>
            </div>
          </article>

          <!-- End cap: fills the space beside the last stage and hands over. -->
          <div class="hidden w-[calc(100vw-var(--w)-var(--pad))] shrink-0 items-end stage:flex">
            <button
              type="button"
              class="group flex flex-col items-start gap-4 border-s border-white/15 ps-6 text-start"
              @click="scrollToTarget('#products')"
            >
              <span class="eyebrow text-white/45">{{ t.products.label }}</span>
              <span
                class="grid size-14 place-items-center bg-ember text-ink transition-colors duration-300 group-hover:bg-white"
              >
                <IconArrow class="rotate-90" />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div class="proc-progress container-x hidden pb-7 pt-6 stage:block">
        <div class="relative h-px bg-white/15">
          <div
            class="proc-fill absolute inset-x-0 -top-px h-[3px] origin-left bg-ember rtl:origin-right"
            style="transform: scaleX(0)"
          ></div>
        </div>
        <ol class="mt-4 grid grid-cols-5 gap-4">
          <li
            v-for="(step, i) in t.process.steps"
            :key="step.key"
            class="eyebrow flex gap-3 whitespace-nowrap transition-colors duration-500"
            :class="i === active ? 'text-white' : 'text-white/35'"
          >
            <span class="text-ember" dir="ltr">{{ pad(i + 1) }}</span>
            {{ step.title }}
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.process {
  --pad: clamp(1.25rem, 4.5vw, 4.5rem);
  --w: min(80vw, 1240px);
}

/* Laptop-height screens (e.g. 1280 × 550 at 150% display scaling): the pinned
   scene has to fit under the header, so everything tightens up. */
@media (min-width: 1024px) and (min-height: 480px) and (max-height: 760px) {
  .proc-head {
    padding-top: 5.5rem;
  }

  .proc-title {
    --fs: clamp(1.9rem, 6.4vh, 3.2rem);
    margin-top: 0.5rem;
  }

  .proc-stage {
    margin-top: 1rem;
  }

  .proc-number {
    --fs: clamp(3rem, 13vh, 6rem);
  }

  .proc-step-title {
    --fs: clamp(1.7rem, 6vh, 2.8rem);
    margin-top: 0.6rem;
  }

  .proc-text {
    margin-top: 0.75rem;
    font-size: 0.95rem;
    line-height: 1.6;
  }

  .proc-facts {
    margin-top: 1rem;
    padding-top: 0.85rem;
    gap: 1rem;
  }

  .proc-progress {
    padding-top: 0.9rem;
    padding-bottom: 0.9rem;
  }
}
</style>
