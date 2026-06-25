import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import { appConfig } from '../config/appConfig.js'

/**
 * Vue I18n instance. Locale tracks `appConfig.locale`, which the boot
 * adapter populates from `window.__DETAIL_BOOT__.app.locale`.
 *
 * To add a language: drop `src/i18n/locales/<tag>.json` next to en.json
 * and register it in the `messages` map below.
 */
export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: appConfig.locale || 'en-US',
  fallbackLocale: 'en-US',
  messages: {
    'en-US': en,
    en,
  },
  missingWarn: false,
  fallbackWarn: false,
})

/**
 * Switch the active locale at runtime. Call from the boot adapter or a
 * future locale switcher.
 */
export function setLocale(tag) {
  if (!tag) return
  i18n.global.locale.value = tag
}
