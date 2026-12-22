import { createApp } from 'vue'

import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/alexandria'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/ibm-plex-sans-arabic/400.css'
import '@fontsource/ibm-plex-sans-arabic/500.css'
import '@fontsource/ibm-plex-sans-arabic/600.css'

import './style.css'
import App from './App.vue'
import { applyTextZoom } from './lib/textZoom'

// Before anything is laid out: every headline's size depends on it.
applyTextZoom()

createApp(App).mount('#app')
