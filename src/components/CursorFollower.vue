<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

/**
 * A ring that trails the pointer (the real cursor stays). It widens over
 * anything clickable, and over elements carrying data-cursor="Label" it
 * becomes an ember disc with that label.
 */
const el = ref(null)
const enabled = ref(false)
const visible = ref(false)
const mode = ref('idle') // idle | link | label
const label = ref('')

let xTo
let yTo

function onMove(e) {
  if (!el.value) return
  if (!visible.value) {
    gsap.set(el.value, { x: e.clientX, y: e.clientY })
    visible.value = true
  }
  xTo(e.clientX)
  yTo(e.clientY)
}

function onOver(e) {
  const target = e.target instanceof Element ? e.target : null
  const tagged = target?.closest('[data-cursor]')
  if (tagged) {
    label.value = tagged.dataset.cursor
    mode.value = 'label'
    return
  }
  mode.value = target?.closest('a, button, [role="button"]') ? 'link' : 'idle'
}

function onOut() {
  visible.value = false
}

onMounted(async () => {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (!fine || prefersReducedMotion()) return
  enabled.value = true
  await nextTick()

  xTo = gsap.quickTo(el.value, 'x', { duration: 0.45, ease: 'power3.out' })
  yTo = gsap.quickTo(el.value, 'y', { duration: 0.45, ease: 'power3.out' })

  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerover', onOver, { passive: true })
  document.documentElement.addEventListener('pointerleave', onOut)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  document.removeEventListener('pointerover', onOver)
  document.documentElement.removeEventListener('pointerleave', onOut)
})
</script>

<template>
  <div
    v-if="enabled"
    ref="el"
    class="cursor"
    :class="[`is-${mode}`, { 'is-visible': visible }]"
    aria-hidden="true"
  >
    <div class="cursor-ring">
      <span class="cursor-label eyebrow">{{ label }}</span>
    </div>
  </div>
</template>

<style scoped>
.cursor {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 88;
  pointer-events: none;
  /* Blending has to live on the moving element itself: a transformed parent
     would isolate it from the page behind. */
  mix-blend-mode: difference;
}

.cursor.is-label {
  mix-blend-mode: normal;
}

.cursor-ring {
  position: absolute;
  left: 0;
  top: 0;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  translate: -50% -50%;
  border: 1px solid rgb(255 255 255 / 0.85);
  border-radius: 999px;
  opacity: 0;
  transition:
    width 0.5s var(--ease-expo),
    height 0.5s var(--ease-expo),
    background-color 0.35s ease,
    border-color 0.35s ease,
    opacity 0.3s ease;
}

.is-visible .cursor-ring {
  opacity: 1;
}

.is-link .cursor-ring {
  width: 58px;
  height: 58px;
  border-color: #fff;
}

.is-label .cursor-ring {
  width: 92px;
  height: 92px;
  border-color: transparent;
  background: var(--color-ember);
}

.cursor-label {
  color: var(--color-ink);
  opacity: 0;
  scale: 0.6;
  transition:
    opacity 0.25s ease,
    scale 0.5s var(--ease-expo);
}

.is-label .cursor-label {
  opacity: 1;
  scale: 1;
}
</style>
