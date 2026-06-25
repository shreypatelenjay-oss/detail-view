import { createApp } from 'vue'
import { installSentry } from './plugins/sentry.js'
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import ToastService from 'primevue/toastservice'
import 'primeicons/primeicons.css'
import './style.css'
import App from './App.vue'
import { router } from './router/index.js'
import { createPinia } from 'pinia'
import { applyBoot } from './boot/applyBoot.js'
import { i18n, setLocale } from './i18n/index.js'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)

// Bridge Laravel → frontend. No-op when window.__DETAIL_BOOT__ is absent
// (dev/mock mode). Must run after Pinia is installed because the users
// store is populated here.
applyBoot(typeof window !== 'undefined' ? window.__DETAIL_BOOT__ : null)

// Sync i18n locale with the (possibly boot-supplied) appConfig.locale.
import { appConfig } from './config/appConfig.js'
setLocale(appConfig.locale)

app.directive('click-outside', {
  beforeMount(el, binding) {
    el._clickOutside = (e) => {
      if (!el.contains(e.target)) binding.value(e)
    }
    document.addEventListener('click', el._clickOutside)
  },
  unmounted(el) {
    document.removeEventListener('click', el._clickOutside)
  },
})

app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: { darkModeSelector: '.dark' },
  },
})
app.use(ToastService)
app.use(router)
app.use(i18n)
installSentry(app, router)

app.mount('#app')
