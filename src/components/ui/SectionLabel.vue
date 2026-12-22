<script setup>
defineProps({
  index: { type: String, required: true },
  text: { type: String, required: true },
  /** Colour class for the index number — override on ember backgrounds. */
  accent: { type: String, default: 'text-ember' },
})
</script>

<template>
  <p class="eyebrow flex items-center gap-4">
    <span :class="accent" dir="ltr">{{ index }}</span>
    <span class="h-px w-10 bg-current opacity-30" aria-hidden="true"></span>
    <span>{{ text }}</span>
  </p>
</template>
