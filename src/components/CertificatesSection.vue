<script setup>
import { ref } from 'vue'
import { gsap, revealLines, revealUp } from '@/lib/gsap'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import SectionLabel from '@/components/ui/SectionLabel.vue'

const { t } = useLocale()
const root = ref(null)

useGsap(root, ({ q }) => {
  revealLines(q('.cert-title')[0])
  revealUp(q('.cert-intro'))

  const rows = q('.cert-row')
  gsap.from(rows, {
    y: 44,
    opacity: 0,
    duration: 1,
    ease: 'expo.out',
    stagger: 0.09,
    scrollTrigger: { trigger: rows[0], start: 'top 88%', once: true },
  })

  const cares = q('.cert-cares')[0]
  gsap.from(cares, {
    clipPath: 'inset(0% 0% 100% 0%)',
    duration: 1.4,
    ease: 'expo.inOut',
    scrollTrigger: { trigger: cares, start: 'top 85%', once: true },
  })
  gsap.from(q('.cert-cares-item'), {
    y: 30,
    opacity: 0,
    duration: 1,
    ease: 'expo.out',
    stagger: 0.1,
    delay: 0.5,
    scrollTrigger: { trigger: cares, start: 'top 85%', once: true },
  })

  // The seal is pressed on once the card is in, then turns with the scroll.
  gsap.from(q('.cert-seal'), {
    scale: 0,
    rotation: -140,
    duration: 1.5,
    ease: 'back.out(1.5)',
    scrollTrigger: { trigger: cares, start: 'top 55%', once: true },
  })
  gsap.to(q('.cert-seal-turn'), {
    rotation: 260,
    ease: 'none',
    scrollTrigger: { trigger: root.value, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
  })
})
</script>

<template>
  <section id="certificates" ref="root" class="bg-bone py-[clamp(5rem,11vw,10rem)] text-ink">
    <div class="container-x">
      <div class="grid items-end gap-8 lg:grid-cols-12">
        <div class="lg:col-span-8">
          <SectionLabel index="07" :text="t.certs.label" class="text-ink/70" />
          <h2 class="cert-title display mt-6 [--fs:clamp(2.5rem,6.4vw,6.5rem)]">{{ t.certs.title }}</h2>
        </div>
        <p class="cert-intro text-lg leading-relaxed text-ink/70 lg:col-span-4 rtl:leading-loose">
          {{ t.certs.intro }}
        </p>
      </div>

      <div class="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-8">
        <!-- ISO — integrated management system -->
        <div class="lg:col-span-7">
          <p class="eyebrow flex items-center justify-between pb-4 text-ink/50">
            <span>ISO</span>
            <span dir="ltr">{{ t.certs.isoBy }}</span>
          </p>
          <ul class="border-t border-ink/25">
            <li
              v-for="(cert, i) in t.certs.iso"
              :key="cert.code"
              class="cert-row group relative flex items-center gap-5 overflow-hidden border-b border-ink/25 py-5 md:gap-8 md:py-6"
            >
              <span
                class="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-500 ease-(--ease-expo) group-hover:scale-y-100"
                aria-hidden="true"
              ></span>
              <span
                class="eyebrow relative w-8 shrink-0 text-ink/40 transition-[color,translate] duration-500 group-hover:translate-x-4 group-hover:text-ember rtl:group-hover:-translate-x-4"
                dir="ltr"
              >
                0{{ i + 1 }}
              </span>
              <span
                class="display relative flex-1 [--fs:clamp(1.6rem,3.3vw,3.2rem)] !leading-none transition-colors duration-500 group-hover:text-white rtl:text-right"
                dir="ltr"
              >
                {{ cert.code }}
              </span>
              <span
                class="relative max-w-[16ch] text-end text-[0.95rem] leading-snug text-ink/65 transition-[color,translate] duration-500 group-hover:-translate-x-4 group-hover:text-white/80 sm:max-w-[24ch] md:text-base rtl:group-hover:translate-x-4"
              >
                {{ cert.name }}
              </span>
            </li>
          </ul>
        </div>

        <!-- CARES — product certification -->
        <div class="relative lg:col-span-5">
          <aside class="cert-cares h-full bg-ink p-7 pb-24 text-white md:p-10 md:pb-28">
            <div class="cert-cares-item flex items-start justify-between gap-4">
              <h3 class="display [--fs:clamp(2.2rem,3.6vw,3.6rem)]">{{ t.certs.caresTitle }}</h3>
              <span class="eyebrow shrink-0 bg-ember px-3 py-2 text-ink">{{ t.certs.caresSince }}</span>
            </div>
            <ul class="mt-8">
              <li
                v-for="item in t.certs.cares"
                :key="item.code"
                class="cert-cares-item border-t border-white/15 py-5 last:pb-0"
              >
                <p class="font-mono text-sm font-medium text-ember">
                  <bdi>{{ item.code }}</bdi>
                </p>
                <p class="mt-2 leading-relaxed text-white/70 rtl:leading-loose">{{ item.text }}</p>
              </li>
            </ul>
          </aside>

          <!-- The seal on the corner of the certificate: it turns as the page moves. -->
          <div
            class="cert-seal pointer-events-none absolute -bottom-10 end-6 size-28 md:-bottom-12 md:end-10 md:size-36"
            aria-hidden="true"
          >
            <div class="cert-seal-turn h-full w-full" dir="ltr">
              <svg viewBox="0 0 200 200" class="cert-seal-spin h-full w-full">
                <circle cx="100" cy="100" r="100" fill="#ff5a1f" />
                <circle cx="100" cy="100" r="56" fill="none" stroke="#090b0e" stroke-opacity="0.3" />
                <path
                  id="cert-seal-arc"
                  d="M 100,100 m -76,0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
                  fill="none"
                />
                <text font-family="'IBM Plex Mono', monospace" font-size="13" font-weight="500" fill="#090b0e">
                  <textPath href="#cert-seal-arc" textLength="472" lengthAdjust="spacing">
                    ISO 9001 · ISO 14001 · ISO 45001 · ISO 50001 · CARES ·
                  </textPath>
                </text>
              </svg>
            </div>
            <svg
              viewBox="0 0 24 24"
              class="absolute inset-0 m-auto size-9 md:size-11"
              fill="none"
              stroke="#090b0e"
              stroke-width="2.2"
              stroke-linecap="square"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cert-seal-spin {
  animation: seal-spin 32s linear infinite;
}

@keyframes seal-spin {
  to { rotate: 360deg; }
}

@media (prefers-reduced-motion: reduce) {
  .cert-seal-spin {
    animation: none;
  }
}
</style>
