import { ref, computed, watchEffect } from 'vue'
import { content } from '@/data/content'

const STORAGE_KEY = 'solbmisr-locale'
/** What a first-time visitor sees; index.html's lang/dir/title match it. */
const DEFAULT_LOCALE = 'ar'

function initialLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'ar' || stored === 'en') return stored
  } catch {
    /* storage unavailable — fall through */
  }
  return DEFAULT_LOCALE
}

const locale = ref(initialLocale())
const t = computed(() => content[locale.value])
const isRtl = computed(() => locale.value === 'ar')
/** +1 in LTR, -1 in RTL — multiply horizontal motion by this. */
const dir = computed(() => (isRtl.value ? -1 : 1))

watchEffect(() => {
  const html = document.documentElement
  html.lang = locale.value
  html.dir = isRtl.value ? 'rtl' : 'ltr'
  document.title = t.value.meta.title
})

function applyLocale(next) {
  locale.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* ignore */
  }
}

/** App.vue installs a handler that wraps the switch in a curtain transition. */
let switchHandler = null

export function useLocale() {
  return {
    locale,
    t,
    isRtl,
    dir,
    applyLocale,
    onSwitch(fn) {
      switchHandler = fn
    },
    toggleLocale() {
      const next = locale.value === 'en' ? 'ar' : 'en'
      if (switchHandler) switchHandler(next)
      else applyLocale(next)
    },
  }
}
