/**
 * Config-integrity guard for the config-driven detail page.
 *
 * As modules grow (e.g. Accounts with 11 tabs, Bugs with 10 stages), the most
 * common breakage is a panel/stage referencing a field key that doesn't exist
 * in the module's field registry — which renders as a silent blank instead of
 * an error. These tests catch dangling references across every module.
 */
import { describe, it, expect } from 'vitest'
import { moduleConfigs, seedRecords } from '../src/modules/index.js'

const moduleKeys = Object.keys(moduleConfigs)

describe('module config integrity', () => {
  it('registers a seed record list for every configured module', () => {
    for (const key of moduleKeys) {
      expect(Array.isArray(seedRecords[key]), `seed records missing for "${key}"`).toBe(true)
    }
  })

  describe.each(moduleKeys)('module "%s"', (key) => {
    const config = moduleConfigs[key]
    const fieldKeys = new Set(Object.keys(config.fields ?? {}))

    it('every "fields" panel references a defined field', () => {
      for (const tab of config.tabs ?? []) {
        for (const panel of tab.panels ?? []) {
          if (panel.type !== 'fields') continue
          for (const f of panel.fields ?? []) {
            expect(fieldKeys.has(f), `tab "${tab.key}" panel "${panel.key}" → unknown field "${f}"`).toBe(true)
          }
        }
      }
    })

    it('left-panel aboutFields + avatarField are defined fields', () => {
      const { aboutFields = [], avatarField } = config.leftPanel ?? {}
      for (const f of [...aboutFields, avatarField].filter(Boolean)) {
        expect(fieldKeys.has(f), `leftPanel references unknown field "${f}"`).toBe(true)
      }
    })

    it('recordLabelField is present (registry field or a record property)', () => {
      const label = config.recordLabelField
      const onRecord = (seedRecords[key] ?? []).every(r => label in r)
      expect(fieldKeys.has(label) || onRecord, `recordLabelField "${label}" not resolvable`).toBe(true)
    })

    it('stages: statusField and statusMap values are consistent when enabled', () => {
      const stages = config.stages
      if (!stages?.enabled) return
      // Every stage item key has a statusMap entry (if a statusMap is used).
      if (stages.statusMap) {
        for (const item of stages.items ?? []) {
          expect(stages.statusMap[item.key], `stage "${item.key}" missing from statusMap`).toBeTruthy()
        }
      }
      // celebrationStage, when set, must be a real stage key.
      if (stages.celebrationStage) {
        const keys = (stages.items ?? []).map(s => s.key)
        expect(keys).toContain(stages.celebrationStage)
      }
    })
  })
})
