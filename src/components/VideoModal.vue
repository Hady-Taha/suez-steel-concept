<script setup>
import { watch, onMounted, onBeforeUnmount } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { videoOpen, lockScroll } from '@/composables/useApp'
import { VIDEO_ID } from '@/data/assets'

const { t } = useLocale()

function close() {
  videoOpen.value = false
}

function onKey(e) {
  if (e.key === 'Escape' && videoOpen.value) close()
}

watch(videoOpen, (open) => lockScroll(open))

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="video">
    <div
      v-if="videoOpen"
      class="fixed inset-0 z-[80] grid place-items-center bg-ink/92 p-4 backdrop-blur-md md:p-10"
      role="dialog"
      aria-modal="true"
      :aria-label="t.milestone.cta"
      @click.self="close"
    >
      <div class="video-frame w-full max-w-6xl">
        <div class="mb-3 flex items-center justify-between">
          <p class="eyebrow text-white/60">{{ t.milestone.label }} — {{ t.milestone.date }}</p>
          <button
            type="button"
            class="grid size-11 place-items-center bg-white text-ink transition-colors hover:bg-ember"
            :aria-label="t.nav.close"
            @click="close"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="size-4" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
        <div class="aspect-video bg-black">
          <iframe
            :src="`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`"
            :title="t.milestone.cta"
            class="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowfullscreen
          ></iframe>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.video-enter-active,
.video-leave-active {
  transition: opacity 0.45s ease;
}

.video-enter-active .video-frame,
.video-leave-active .video-frame {
  transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
}

.video-enter-from,
.video-leave-to {
  opacity: 0;
}

.video-enter-from .video-frame,
.video-leave-to .video-frame {
  transform: translateY(40px) scale(0.97);
}
</style>
