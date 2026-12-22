<script setup>
import { onMounted, ref } from 'vue'
import { gsap, revealUp } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import { videoOpen } from '@/composables/useApp'
import { assets } from '@/data/assets'

const { t } = useLocale()
const root = ref(null)
const pin = ref(null)
const story = ref(null)

/* The scene is pinned at exactly one screen tall, so its story has to fit in
   that screen — under the header where it can. On a small phone, or one that
   draws text larger than the page asked for, it may not. Then the story is
   first set tighter, and if it still cannot fit, the scene is left unpinned
   and simply as tall as its story needs. Returns whether it can be pinned. */
const HEADER_ROOM = 84
const EDGE_ROOM = 16

function settle() {
  const scene = pin.value
  const spare = () => scene.offsetHeight - story.value.offsetHeight

  // Too short for a full-screen scene at all (a phone on its side).
  if (window.matchMedia('(max-height: 479px)').matches) {
    scene.dataset.fit = 'still'
    return false
  }

  scene.removeAttribute('data-fit')
  if (spare() >= HEADER_ROOM) return true
  scene.dataset.fit = 'tight'
  if (spare() >= EDGE_ROOM) return true
  scene.dataset.fit = 'still'
  return false
}

// Also without animation (reduced motion), where the setup below never runs.
onMounted(settle)

useGsap(root, ({ q, mm }) => {
  // Pinned: a framed photograph opens up to fill the screen, then the story lands.
  // `from` is where the frame starts.
  const pinned = (from) =>
    gsap
      .timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: pin.value,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: true,
          anticipatePin: 1,
        },
      })
      .fromTo(q('.ms-media'), { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, 0)
      .fromTo(q('.ms-img'), { scale: 1.12 }, { scale: 1, duration: 1 }, 0)
      .to(q('.ms-year'), { xPercent: -12, opacity: 0, duration: 0.6, ease: 'power1.in' }, 0)
      .to(q('.ms-intro'), { opacity: 0, y: -30, duration: 0.3, ease: 'power1.in' }, 0)
      .fromTo(q('.ms-shade'), { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'none' }, 0.6)
      .from(q('.ms-item'), { y: 60, opacity: 0, duration: 0.45, stagger: 0.07, ease: 'power2.out' }, 0.72)
      .to({}, { duration: 0.3 })

  // Unpinned: the photograph is simply there, drifting a little as it passes,
  // and the story fades in.
  const still = () => {
    gsap.set(q('.ms-year, .ms-intro'), { autoAlpha: 0 })
    gsap.fromTo(
      q('.ms-img'),
      { scale: 1.14 },
      { scale: 1, ease: 'none', scrollTrigger: { trigger: pin.value, start: 'top bottom', end: 'bottom top', scrub: true } },
    )
    revealUp(q('.ms-item'), { stagger: 0.08 })
  }

  // Wide screens: the frame sits over the right of the picture, where the subjects are.
  mm.add('(min-width: 768px)', () => {
    if (settle()) pinned('inset(19% 6% 19% 47%)')
    else still()
  })
  // Narrow screens: the frame sits high (faces in view) and the year goes below it.
  mm.add('(max-width: 767px)', () => {
    if (settle()) pinned('inset(11% 7% 40% 7%)')
    else still()
  })
})
</script>

<template>
  <section id="milestone" ref="root" class="bg-ink text-white">
    <div ref="pin" class="ms-pin relative flex h-svh flex-col overflow-hidden">
      <!-- before the photograph opens -->
      <div
        class="pointer-events-none absolute inset-y-0 left-[4.5vw] flex flex-col justify-center max-md:top-[64%] max-md:justify-start"
        dir="ltr"
      >
        <p class="ms-intro eyebrow text-white/60">
          <bdi>{{ t.milestone.label }}</bdi> — <bdi>{{ t.milestone.date }}</bdi>
        </p>
        <span
          class="ms-year display mt-4 block [--fs:clamp(7rem,23vw,25rem)] !leading-[0.85] text-outline"
          aria-hidden="true"
        >
          2019
        </span>
      </div>

      <div class="ms-media absolute inset-0">
        <img
          :src="assets.milestone"
          alt=""
          loading="lazy"
          class="ms-img h-full w-full object-cover object-[50%_30%] max-md:object-[80%_30%]"
        />
        <div class="ms-shade absolute inset-0">
          <div class="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-ink/30"></div>
          <div class="absolute inset-0 bg-linear-to-r from-ink/75 via-ink/20 to-transparent"></div>
        </div>
      </div>

      <!-- The copy stays on the physical left in both directions, so it never
           covers the subjects on the right of the photograph. -->
      <div ref="story" class="ms-body container-x relative z-10 mt-auto pb-10 md:pb-14">
        <div class="ms-grid grid items-end gap-8 lg:grid-cols-12">
          <div class="lg:col-span-7 rtl:lg:col-start-6 rtl:lg:row-start-1">
            <p class="ms-item eyebrow flex items-center gap-4 text-ember">
              <span class="h-px w-10 bg-ember" aria-hidden="true"></span>
              {{ t.milestone.date }}
            </p>
            <h2 class="ms-title ms-item display mt-5 max-w-[16ch] [--fs:clamp(2.4rem,min(6.6vw,11.5vh),7rem)] rtl:max-w-[20ch]">
              {{ t.milestone.title }}
            </h2>
            <p class="ms-text ms-item mt-7 max-w-[58ch] leading-relaxed text-white/80 md:text-lg rtl:leading-loose">
              {{ t.milestone.text }}
            </p>
            <button type="button" class="ms-cta ms-item btn btn-ember mt-7" :data-cursor="t.ui.play" @click="videoOpen = true">
              <svg viewBox="0 0 24 24" fill="currentColor" class="size-3.5" aria-hidden="true">
                <path d="M6 4l14 8-14 8z" />
              </svg>
              {{ t.milestone.cta }}
            </button>
          </div>

          <ul
            class="ms-stats ms-item grid grid-cols-3 gap-5 border-t border-white/25 pt-5 lg:col-span-4 lg:col-start-9 rtl:lg:col-start-1 rtl:lg:row-start-1"
          >
            <li v-for="stat in t.milestone.stats" :key="stat.k">
              <p class="ms-stat display [--fs:clamp(2rem,3.6vw,3.6rem)]">{{ stat.v }}</p>
              <p class="mt-2 text-[0.82rem] leading-snug text-white/65">{{ stat.k }}</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Laptop-height screens (e.g. 1280 × 550 at 150% display scaling): the pinned
   scene is exactly one screen tall, so the story has to fit under the header. */
@media (min-width: 768px) and (min-height: 480px) and (max-height: 760px) {
  .ms-body {
    padding-bottom: 1.75rem;
  }

  .ms-title {
    --fs: clamp(2rem, 9.5vh, 4.5rem);
    margin-top: 0.75rem;
    max-width: 22ch;
  }

  .ms-text {
    margin-top: 0.9rem;
    font-size: 1rem;
    line-height: 1.7;
  }

  .ms-cta {
    margin-top: 1.1rem;
  }

  .ms-stat {
    --fs: clamp(1.7rem, 6vh, 2.8rem);
  }
}

/* The story set tighter, when it would not otherwise fit the pinned screen —
   see settle(). */
.ms-pin[data-fit='tight'] .ms-body {
  padding-bottom: 1.5rem;
}

.ms-pin[data-fit='tight'] .ms-grid {
  gap: 1.25rem;
}

.ms-pin[data-fit='tight'] .ms-title {
  margin-top: 0.75rem;
}

.ms-pin[data-fit='tight'] .ms-text {
  margin-top: 0.9rem;
  line-height: 1.7;
}

.ms-pin[data-fit='tight'] .ms-cta {
  margin-top: 1.1rem;
}

.ms-pin[data-fit='tight'] .ms-stats {
  padding-top: 0.9rem;
}

/* Not pinned: as tall as the story needs, the photograph clear above it. */
.ms-pin[data-fit='still'] {
  height: auto;
  min-height: max(100svh, 640px);
  padding-top: 34svh;
}
</style>
