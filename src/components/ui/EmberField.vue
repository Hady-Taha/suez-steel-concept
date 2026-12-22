<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { prefersReducedMotion } from '@/lib/gsap'

/**
 * Sparks drifting up from a furnace. Fills whatever box the parent gives it,
 * and only draws while that box is on screen.
 */
const props = defineProps({
  /** Sparks on a wide screen; phones get about half. */
  count: { type: Number, default: 44 },
})

const canvas = ref(null)

let ctx
let sparks = []
let width = 0
let height = 0
let raf = 0
let last = 0
let io
let ro

const rand = (min, max) => min + Math.random() * (max - min)

function reset(s, scatter) {
  s.x = rand(0, width)
  s.y = scatter ? rand(0, height) : height + rand(4, 40)
  s.vy = rand(16, 58)
  s.drift = rand(-10, 10)
  s.sway = rand(6, 22)
  s.phase = rand(0, Math.PI * 2)
  s.size = rand(0.6, 1.9)
  s.life = rand(4, 10)
  s.age = scatter ? rand(0, s.life * 0.6) : 0
  s.hot = Math.random() > 0.72
}

function resize() {
  const el = canvas.value
  if (!el || !ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  width = el.clientWidth
  height = el.clientHeight
  el.width = Math.round(width * dpr)
  el.height = Math.round(height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const target = Math.round(props.count * (width < 768 ? 0.5 : 1))
  while (sparks.length < target) {
    const s = {}
    reset(s, true)
    sparks.push(s)
  }
  sparks.length = target
}

function frame(now) {
  raf = requestAnimationFrame(frame)
  const dt = Math.min((now - last) / 1000, 0.05)
  last = now

  ctx.clearRect(0, 0, width, height)
  ctx.globalCompositeOperation = 'lighter'

  for (const s of sparks) {
    s.age += dt
    s.y -= s.vy * dt
    s.x += (s.drift + Math.sin(s.age * 1.6 + s.phase) * s.sway) * dt
    if (s.age > s.life || s.y < -10) reset(s, false)

    const t = s.age / s.life
    const fade = Math.min(t * 6, 1) * (1 - t) ** 1.4
    const alpha = fade * (0.75 + 0.25 * Math.sin(s.age * 9 + s.phase))

    // A soft halo, then the bright core.
    ctx.fillStyle = `rgba(255,90,31,${alpha * 0.14})`
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.size * 4.5, 0, 6.2832)
    ctx.fill()

    ctx.fillStyle = s.hot ? `rgba(255,196,110,${alpha})` : `rgba(255,104,44,${alpha})`
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.size, 0, 6.2832)
    ctx.fill()
  }
}

function play(on) {
  cancelAnimationFrame(raf)
  raf = 0
  if (!on) return
  last = performance.now()
  raf = requestAnimationFrame(frame)
}

onMounted(() => {
  if (prefersReducedMotion() || !canvas.value) return
  ctx = canvas.value.getContext('2d')
  resize()

  ro = new ResizeObserver(resize)
  ro.observe(canvas.value)

  io = new IntersectionObserver(([entry]) => play(entry.isIntersecting))
  io.observe(canvas.value)
})

onBeforeUnmount(() => {
  play(false)
  io?.disconnect()
  ro?.disconnect()
})
</script>

<template>
  <canvas ref="canvas" class="pointer-events-none block h-full w-full" aria-hidden="true"></canvas>
</template>
