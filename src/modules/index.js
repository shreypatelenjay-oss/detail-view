import { reactive } from 'vue'
import { cloneData } from '../utils/clone.js'

import { leadsDetailConfig } from './leads/leadsDetailConfig.js'
import { leadsMockRecords } from './leads/leadsMockData.js'
import { contactsDetailConfig } from './contacts/contactsDetailConfig.js'
import { contactsMockRecords } from './contacts/contactsMockData.js'
import { opportunitiesDetailConfig } from './opportunities/opportunitiesDetailConfig.js'
import { opportunitiesMockRecords } from './opportunities/opportunitiesMockData.js'
import { accountsDetailConfig } from './accounts/accountsDetailConfig.js'
import { accountsMockRecords } from './accounts/accountsMockData.js'
import { bugsDetailConfig } from './bugs/bugsDetailConfig.js'
import { bugsMockRecords } from './bugs/bugsMockData.js'

/**
 * History (the activity timeline) is not part of the tab navigation — it is
 * surfaced as a standalone button rendered before the tab bar. The first data
 * tab stays the initial view; the tab section keeps working unchanged.
 *
 * Returns a shallow copy of the config with the history tab removed from
 * `tabs` and exposed as `historyTab`. Idempotent and a no-op when there is no
 * history tab (or removing it would leave the tab bar empty), so it's safe to
 * apply at every config-ingestion seam. The history tab is matched by its
 * `key` or by containing a panel of `type: 'activity'`, so a differently-keyed
 * tab is still recognised.
 *
 * @template {import('./configTypes.js').ModuleConfig} T
 * @param {T} config
 * @returns {T}
 */
export function extractHistoryTab(config) {
  const tabs = config?.tabs
  if (config?.historyTab || !Array.isArray(tabs) || tabs.length < 2) return config
  const idx = tabs.findIndex(
    (t) => t?.key === 'activities' || t?.panels?.some((p) => p?.type === 'activity')
  )
  if (idx < 0) return config
  const remaining = [...tabs]
  const [historyTab] = remaining.splice(idx, 1)
  return { ...config, tabs: remaining, historyTab }
}

function normalizeConfigs(map) {
  const out = {}
  for (const k of Object.keys(map)) out[k] = extractHistoryTab(map[k])
  return out
}

/**
 * Per-module *config* (layout, fields, stages, etc.) — production data shape.
 * In the boot-adapter world, `setModuleConfigs(boot.layouts)` replaces this.
 *
 * @type {Record<string, import('./configTypes.js').ModuleConfig>}
 */
export const moduleConfigs = reactive(
  normalizeConfigs({
    leads: leadsDetailConfig,
    contacts: contactsDetailConfig,
    opportunities: opportunitiesDetailConfig,
    accounts: accountsDetailConfig,
    bugs: bugsDetailConfig,
  })
)

export function setModuleConfigs(next) {
  const normalized = normalizeConfigs(next)
  for (const k of Object.keys(moduleConfigs)) delete moduleConfigs[k]
  Object.assign(moduleConfigs, normalized)
}

/**
 * Mock seed records — DEV ONLY. Used by the mock service layer to simulate
 * a backend. In production this object is not consulted; the real service
 * issues HTTP requests instead.
 *
 * @type {Record<string, object[]>}
 */
export const seedRecords = reactive({
  leads: leadsMockRecords.map(cloneData),
  contacts: contactsMockRecords.map(cloneData),
  opportunities: opportunitiesMockRecords.map(cloneData),
  accounts: accountsMockRecords.map(cloneData),
  bugs: bugsMockRecords.map(cloneData),
})
