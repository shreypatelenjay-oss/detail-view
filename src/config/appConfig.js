import { reactive } from 'vue'

/**
 * App-level runtime config — injected at boot from the Laravel backend.
 * Components read this for locale-aware formatting, base paths, feature flags.
 *
 * @typedef {Object} AppConfig
 * @property {string}   locale          IETF tag, e.g. 'en-US', 'en-IN'.
 * @property {string}   currency        ISO 4217, used as default for currency fields.
 * @property {string}   timezone        IANA tz, e.g. 'Asia/Kolkata'.
 * @property {string}   dateFormat      'short' | 'medium' | 'long' | 'full'.
 * @property {string}   basePath        Mount path when embedded in Laravel (e.g. '/crm').
 * @property {Object}   featureFlags    Boolean toggles for in-progress features.
 * @property {Object}   permissions     Current user's permission set (see usePermissions).
 */

/** @type {AppConfig} */
export const appConfig = reactive({
  locale: 'en-US',
  currency: 'USD',
  timezone: 'UTC',
  dateFormat: 'medium',
  basePath: '/',
  featureFlags: {},
  permissions: null,
})

export function setAppConfig(next = {}) {
  Object.assign(appConfig, next)
}
