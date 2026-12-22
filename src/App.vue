<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { gsap, ScrollTrigger, ScrollSmoother, prefersReducedMotion } from '@/lib/gsap'
import { preloadCritical, loadFonts } from '@/lib/preload'
import { useLocale } from '@/composables/useLocale'
import { introStarted, smoother, lockScroll } from '@/composables/useApp'
import { assets } from '@/data/assets'

import Preloader from '@/components/Preloader.vue'
import SiteHeader from '@/components/SiteHeader.vue'
import HeroSection from '@/components/HeroSection.vue'
import MarqueeStrip from '@/components/MarqueeStrip.vue'
import AboutSection from '@/components/AboutSection.vue'
import CapacitySection from '@/components/CapacitySection.vue'
import ProcessSection from '@/components/ProcessSection.vue'
import ProductsSection from '@/components/ProductsSection.vue'
import MilestoneSection from '@/components/MilestoneSection.vue'
import HistorySection from '@/components/HistorySection.vue'
import VisionSection from '@/components/VisionSection.vue'
import CertificatesSection from '@/components/CertificatesSection.vue'
import ContactSection from '@/components/ContactSection.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import ProductDrawer from '@/components/ProductDrawer.vue'
import VideoModal from '@/components/VideoModal.vue'
import ChapterTag from '@/components/ChapterTag.vue'
import CursorFollower from '@/components/CursorFollower.vue'

const { locale, applyLocale, onSwitch } = useLocale()

const critical = preloadCritical(locale.value, assets.hero)
const fontsReady = ref(false)
const showPreloader = ref(true)
const curtain = ref(null)
const progress = ref(null)

critical.fonts.then(() => (fontsReady.value = true))

// The intro always plays from the top of the page.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

let progressTween
let contentObserver
let refreshTimer = 0
let measuredHeight = 0

const contentHeight = () => document.querySelector('#smooth-content')?.offsetHeight ?? 0
const rememberHeight = () => (measuredHeight = contentHeight())

onMounted(() => {
  // Safety net: anything that changes the page's height after the scroll
  // positions were measured (a late web font, text re-wrapping, an image
  // without a reserved box) would leave the pinned sections starting in the
  // wrong place. Re-measure whenever the content's height really changes.
  ScrollTrigger.addEventListener('refresh', rememberHeight)
  contentObserver = new ResizeObserver(() => {
    if (Math.abs(contentHeight() - measuredHeight) < 2) return
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150)
  })
  contentObserver.observe(document.querySelector('#smooth-content'))

  if (!prefersReducedMotion()) {
    smoother.value = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.1,
      smoothTouch: false,
      effects: false,
    })

    progressTween = gsap.to(progress.value, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    })
  }
  lockScroll(true)
})

onBeforeUnmount(() => {
  clearTimeout(refreshTimer)
  contentObserver?.disconnect()
  ScrollTrigger.removeEventListener('refresh', rememberHeight)
  progressTween?.scrollTrigger?.kill()
  smoother.value?.kill()
})

// Sections mount once fonts are in — re-measure everything after that.
watch(fontsReady, async () => {
  await nextTick()
  ScrollTrigger.refresh()
})

function onReveal() {
  introStarted.value = true
  lockScroll(false)
}

/* Language switch: an ember curtain covers the page while every section is
   re-mounted (the <main> is keyed on locale), so all GSAP contexts rebuild
   cleanly for the new text direction. */
let switching = false

onSwitch(async (next) => {
  if (switching) return
  switching = true

  const animate = !prefersReducedMotion() && curtain.value
  const y = smoother.value ? smoother.value.scrollTop() : window.scrollY

  if (animate) {
    await gsap.fromTo(
      curtain.value,
      { scaleY: 0, transformOrigin: '50% 100%' },
      { scaleY: 1, duration: 0.65, ease: 'expo.inOut' },
    )
  }

  await loadFonts(next)
  applyLocale(next)
  await nextTick()
  ScrollTrigger.refresh()

  if (smoother.value) smoother.value.scrollTop(y)
  else window.scrollTo(0, y)

  if (animate) {
    await gsap.to(curtain.value, {
      scaleY: 0,
      transformOrigin: '50% 0%',
      duration: 0.75,
      ease: 'expo.inOut',
      delay: 0.1,
    })
  }

  switching = false
})
</script>

<template>
  <Preloader
    v-if="showPreloader"
    :ready="critical.all"
    @reveal="onReveal"
    @done="showPreloader = false"
  />

  <SiteHeader />

  <div
    ref="progress"
    class="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-ember rtl:origin-right"
    style="transform: scaleX(0)"
    aria-hidden="true"
  ></div>

  <div id="smooth-wrapper">
    <div id="smooth-content">
      <main v-if="fontsReady" :key="locale">
        <HeroSection />
        <MarqueeStrip />
        <AboutSection />
        <CapacitySection />
        <ProcessSection />
        <ProductsSection />
        <MilestoneSection />
        <HistorySection />
        <VisionSection />
        <CertificatesSection />
        <ContactSection />
        <SiteFooter />
      </main>
    </div>
  </div>

  <ChapterTag />

  <ProductDrawer />
  <VideoModal />
  <CursorFollower />

  <div
    ref="curtain"
    class="pointer-events-none fixed inset-0 z-[95] bg-ember"
    style="transform: scaleY(0)"
    aria-hidden="true"
  ></div>

  <div class="grain" aria-hidden="true"></div>
</template>
