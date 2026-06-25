import { setAppConfig } from '../config/appConfig.js'
import { setAppModules } from '../config/appModules.js'
import { setModuleConfigs } from '../modules/index.js'
import { useUsersStore } from '../stores/usersStore.js'
import { useRecordStore } from '../stores/recordStore.js'
import { parseBoot } from './bootSchema.js'

/**
 * Apply the Laravel boot payload to the frontend's reactive state.
 * Called once at startup before the router mounts.
 *
 * Expected payload shape (Laravel-supplied, draft):
 *
 * window.__DETAIL_BOOT__ = {
 *   app: {
 *     locale, currency, timezone, dateFormat, basePath, featureFlags, permissions
 *   },
 *   modules: {                       // app-level identity / nav
 *     leads: { key, label, pluralLabel, icon, color, bg, nav, navOrder, routable },
 *     ...
 *   },
 *   layouts: {                       // per-module behavior config
 *     leads: ModuleConfig,           // matches configTypes.js#ModuleConfig
 *     ...
 *   },
 *   users: CrmUser[],
 *   prefetch: {                      // optional above-the-fold record bundle
 *     module, id, record, siblingContext, relatedCounts, subPanels
 *   }
 * }
 *
 * The function is idempotent and a no-op when the payload is missing —
 * the SPA continues to run against the dev/mock layer.
 *
 * @param {object} [boot]
 */
export function applyBoot(boot) {
  if (!boot) return

  // Validate at the boundary. Contract drift surfaces here, loudly, with a
  // developer-readable error pointing at the offending path — not as a
  // mysterious blank UI five components deep.
  const parsed = parseBoot(boot)

  if (parsed.app) setAppConfig(parsed.app)
  if (parsed.modules) setAppModules(parsed.modules)
  if (parsed.layouts) setModuleConfigs(parsed.layouts)
  if (parsed.users) useUsersStore().setUsers(parsed.users)

  // Pre-seed the record store from the prefetch bundle so the first render
  // shows content immediately (zero-loading-flash) without a round-trip.
  // RecordDetailView calls store.isHydrated() and skips loadRecord when true.
  if (parsed.prefetch) {
    // Attach the module config from layouts so the store has it ready.
    const prefetchWithConfig = {
      ...parsed.prefetch,
      moduleConfig:
        parsed.prefetch.module && parsed.layouts
          ? (parsed.layouts[parsed.prefetch.module] ?? null)
          : null,
    }
    useRecordStore().hydrateFromBoot(prefetchWithConfig)
  }
}
