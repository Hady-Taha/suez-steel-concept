<script setup>
import { ref, watch } from 'vue'
import { gsap } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import { introStarted, scrollToTarget, videoOpen } from '@/composables/useApp'
import { assets } from '@/data/assets'
import IconArrow from '@/components/ui/IconArrow.vue'
import EmberField from '@/components/ui/EmberField.vue'
import { vMagnetic } from '@/lib/magnetic'

const { t } = useLocale()
const root = ref(null)

let intro

useGsap(root, () => {
  // Intro — held until the preloader starts to lift.
  intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
  intro
    .from('.hero-media', { scale: 1.28, duration: 2.6 }, 0)
    .from('.hero-line', { yPercent: 112, duration: 1.5, stagger: 0.13 }, 0.2)
    .from('.hero-fade', { y: 34, opacity: 0, duration: 1.3, stagger: 0.09 }, 0.75)

  if (introStarted.value) intro.play()

  // Scroll — the picture sinks and the copy lifts away.
  gsap
    .timeline({
      scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom top', scrub: true },
    })
    .to('.hero-img', { yPercent: 16, scale: 1.1, ease: 'none' }, 0)
    .to('.hero-content', { yPercent: -14, opacity: 0, ease: 'none' }, 0)
    .to('.hero-shade', { opacity: 1, ease: 'none' }, 0)
})

watch(introStarted, (started) => started && intro?.play())
</script>

<template>
  <!-- At least one screen tall, and taller when the copy needs it: the top
       padding keeps the copy from ever sliding up underneath the fixed header. -->
  <section id="top" ref="root" class="hero relative flex min-h-svh flex-col overflow-hidden bg-ink pt-[88px]">
    <div class="hero-media absolute inset-0">
      <img
        :src="assets.hero"
        alt=""
        class="hero-img absolute inset-0 h-full w-full object-cover"
        fetchpriority="high"
      />
      <div class="absolute inset-0 bg-linear-to-t from-ink via-ink/30 to-ink/60"></div>
      <div
        class="absolute inset-0 bg-linear-to-r from-ink/70 via-ink/10 to-transparent rtl:bg-linear-to-l"
      ></div>
      <EmberField :count="40" class="absolute inset-0" />
      <div class="hero-shade absolute inset-0 bg-ink opacity-0"></div>
    </div>

    <div class="hero-content container-x relative z-10 mt-auto pb-7 md:pb-9">
      <p class="hero-fade eyebrow flex items-center gap-4 text-white/85">
        <span class="h-px w-10 bg-ember" aria-hidden="true"></span>
        {{ t.hero.eyebrow }}
      </p>

      <h1
        class="hero-title display mt-5 [--fs:clamp(2.75rem,min(12.4vw,20vh),13rem)] text-white md:mt-7 rtl:[--display-scale:0.84] rtl:!leading-[1.22]"
      >
        <span v-for="line in t.hero.title" :key="line" class="block overflow-hidden rtl:pb-[0.1em]">
          <span class="hero-line block">{{ line }}</span>
        </span>
        <span class="block overflow-hidden rtl:pb-[0.1em]">
          <span class="hero-line block text-ember">{{ t.hero.accent }}</span>
        </span>
      </h1>

      <div class="hero-row mt-7 grid items-end gap-7 md:mt-9 lg:grid-cols-12">
        <p class="hero-fade max-w-xl text-base leading-relaxed text-white/80 md:text-lg lg:col-span-6">
          {{ t.hero.text }}
        </p>
        <div class="hero-fade flex flex-wrap gap-3 lg:col-span-6 lg:justify-end">
          <button v-magnetic type="button" class="btn btn-ember" @click="scrollToTarget('#products')">
            {{ t.hero.primary }}
            <IconArrow class="btn-icon" />
          </button>
          <button v-magnetic type="button" class="btn btn-ghost" :data-cursor="t.ui.play" @click="videoOpen = true">
            <svg viewBox="0 0 24 24" fill="currentColor" class="size-3.5" aria-hidden="true">
              <path d="M6 4l14 8-14 8z" />
            </svg>
            {{ t.hero.secondary }}
          </button>
        </div>
      </div>

      <div
        class="hero-facts hero-fade mt-8 flex items-end justify-between gap-6 border-t border-white/15 pt-5 md:mt-10"
      >
        <dl class="flex flex-wrap gap-x-10 gap-y-3 md:gap-x-16">
          <div v-for="fact in t.hero.facts" :key="fact.k">
            <dt class="eyebrow text-white/50">{{ fact.k }}</dt>
            <dd class="mt-1 font-mono text-sm text-white">{{ fact.v }}</dd>
          </div>
        </dl>
        <div class="hidden items-center gap-3 sm:flex">
          <span class="eyebrow text-white/50">{{ t.hero.scroll }}</span>
          <span class="relative block h-10 w-px overflow-hidden bg-white/20">
            <span class="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-ember"></span>
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Laptop-height screens (e.g. 1280 × 550 at 150% display scaling): the whole
   opening — headline, buttons and the facts strip — has to fit under the header. */
@media (min-width: 1024px) and (max-height: 700px) {
  .hero-content {
    padding-bottom: 1.25rem;
  }

  .hero-title {
    --fs: clamp(2.75rem, min(12.4vw, 16vh), 13rem);
    margin-top: 0.9rem;
  }

  .hero-row {
    margin-top: 1.1rem;
  }

  .hero-facts {
    margin-top: 1.1rem;
    padding-top: 0.9rem;
  }
}

/* Phones with little height left under the browser's own bars: tighten the
   gaps so the headline, both buttons and the facts strip still open together. */
@media (max-width: 639px) and (max-height: 720px) {
  .hero-content {
    padding-bottom: 1.25rem;
  }

  .hero-title {
    margin-top: 0.75rem;
  }

  .hero-row {
    margin-top: 1.1rem;
    gap: 1.1rem;
  }

  .hero-facts {
    margin-top: 1.1rem;
    padding-top: 0.9rem;
  }
}

.scroll-cue {
  animation: cue 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite;
}

@keyframes cue {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(200%); }
}

@media (prefers-reduced-motion: reduce) {
  .scroll-cue {
    animation: none;
  }
}
</style>
