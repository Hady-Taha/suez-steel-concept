<script setup>
import { ref } from 'vue'
import { gsap, revealUp } from '@/lib/gsap'
import { vMagnetic } from '@/lib/magnetic'
import { useGsap } from '@/composables/useGsap'
import { useLocale } from '@/composables/useLocale'
import { contact } from '@/data/content'
import SectionLabel from '@/components/ui/SectionLabel.vue'
import IconArrow from '@/components/ui/IconArrow.vue'

const { t, dir } = useLocale()
const root = ref(null)

useGsap(root, ({ q }) => {
  gsap.from(q('.contact-line'), {
    yPercent: 112,
    duration: 1.4,
    ease: 'expo.out',
    stagger: 0.14,
    scrollTrigger: { trigger: q('.contact-title')[0], start: 'top 85%', once: true },
  })

  // The two lines slide against each other as the section passes.
  q('.contact-row').forEach((row, i) => {
    const shift = (i % 2 ? -1 : 1) * 3.5 * dir.value
    gsap.fromTo(
      row,
      { xPercent: -shift },
      {
        xPercent: shift,
        ease: 'none',
        scrollTrigger: { trigger: root.value, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
  })

  gsap.from(q('.contact-cta'), {
    scale: 0,
    rotation: -90,
    duration: 1.3,
    ease: 'back.out(1.6)',
    scrollTrigger: { trigger: q('.contact-title')[0], start: 'top 60%', once: true },
  })

  gsap.from(q('.contact-rule'), {
    scaleX: 0,
    duration: 1.6,
    ease: 'expo.inOut',
    scrollTrigger: { trigger: q('.contact-rule')[0], start: 'top 90%', once: true },
  })

  revealUp(q('.contact-col'), { stagger: 0.1 })
})
</script>

<template>
  <section id="contact" ref="root" class="relative overflow-hidden bg-ember py-[clamp(5rem,10vw,9rem)] text-ink">
    <div class="container-x">
      <SectionLabel index="08" :text="t.contact.label" accent="text-ink" class="text-ink/80" />

      <div class="relative">
        <h2 class="contact-title display mt-8 [--fs:clamp(4rem,min(15.5vw,30vh),17rem)]">
          <span
            v-for="line in t.contact.title"
            :key="line"
            class="contact-row block overflow-hidden rtl:pb-[0.1em]"
          >
            <span class="contact-line block">{{ line }}</span>
          </span>
        </h2>

        <!-- Wide screens: one big round button that leans toward the cursor. -->
        <div class="contact-cta absolute bottom-3 end-0 hidden lg:block">
          <a
            v-magnetic="0.32"
            :href="`mailto:${contact.email}`"
            class="group grid size-[clamp(9.5rem,13vw,13rem)] place-items-center rounded-full bg-ink text-white transition-colors duration-500 hover:bg-white hover:text-ink"
          >
            <span class="flex flex-col items-center gap-3">
              <IconArrow
                class="!size-8 -rotate-45 transition-[rotate] duration-500 ease-(--ease-expo) group-hover:rotate-0 rtl:-rotate-[135deg] rtl:group-hover:-rotate-180"
              />
              <span class="eyebrow">{{ t.contact.emailCta }}</span>
            </span>
          </a>
        </div>
      </div>

      <div class="contact-rule mt-10 h-px origin-left bg-ink/40 md:mt-14 rtl:origin-right"></div>

      <div class="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div class="contact-col lg:col-span-4">
          <p class="max-w-sm text-xl font-medium leading-snug md:text-2xl rtl:leading-relaxed">
            {{ t.contact.text }}
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <a :href="`mailto:${contact.email}`" class="btn btn-ink lg:hidden">
              {{ t.contact.emailCta }}
              <IconArrow class="btn-icon" />
            </a>
            <a :href="contact.mapUrl" target="_blank" rel="noopener" class="btn btn-line">
              {{ t.contact.mapCta }}
              <IconArrow class="btn-icon" />
            </a>
          </div>
        </div>

        <!-- The e-mail column is wider than the rest: the address must not wrap or collide. -->
        <div
          class="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-8 lg:col-span-8 lg:col-start-5 xl:grid-cols-[1fr_1fr_1.3fr_0.9fr]"
        >
          <div class="contact-col">
            <p class="eyebrow text-ink/60">{{ t.contact.sales }}</p>
            <ul class="mt-4 space-y-2">
              <li v-for="phone in contact.phones.sales" :key="phone.tel">
                <a :href="`tel:${phone.tel}`" class="contact-phone link-draw font-mono text-[1.02rem] font-medium" dir="ltr">
                  {{ phone.label }}
                </a>
              </li>
            </ul>
          </div>

          <div class="contact-col">
            <p class="eyebrow text-ink/60">{{ t.contact.factory }}</p>
            <ul class="mt-4 space-y-2">
              <li v-for="phone in contact.phones.factory" :key="phone.tel">
                <a :href="`tel:${phone.tel}`" class="contact-phone link-draw font-mono text-[1.02rem] font-medium" dir="ltr">
                  {{ phone.label }}
                </a>
              </li>
            </ul>
          </div>

          <div class="contact-col max-sm:col-span-2">
            <p class="eyebrow text-ink/60">{{ t.contact.emailLabel }}</p>
            <a :href="`mailto:${contact.email}`" class="link-draw mt-4 inline-block font-mono text-[1.02rem] font-medium" dir="ltr">
              {{ contact.email }}
            </a>
            <p class="eyebrow mt-8 text-ink/60">{{ t.contact.hoursLabel }}</p>
            <p class="mt-4 whitespace-pre-line font-medium leading-relaxed">{{ t.contact.hours }}</p>
          </div>

          <div class="contact-col max-sm:col-span-2">
            <p class="eyebrow text-ink/60">{{ t.contact.addressLabel }}</p>
            <p class="mt-4 whitespace-pre-line font-medium leading-relaxed">{{ t.contact.address }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Phones: the two columns of numbers are narrow. A number follows the
   reader's text size (--tz, see src/lib/textZoom.js) only as far as its
   column allows, so it stays on one line instead of breaking in two. */
@media (max-width: 639px) {
  .contact-col {
    container-type: inline-size;
  }

  .contact-phone {
    font-size: calc(min(1.02rem * var(--tz, 1), 12cqi) / var(--tz, 1));
  }
}
</style>
