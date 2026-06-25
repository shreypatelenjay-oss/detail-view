import { ref, watch } from 'vue'
import {
  fetchSiblingIds,
  fetchRelatedCounts as svcFetchRelated,
} from '../services/recordService.js'

/**
 * Resolve related-module counts for the current record.
 *
 * - Entries with `parentField` are scoped to the parent record (one round-trip
 *   to the parent-scoped counts endpoint).
 * - Bare string entries fall back to total module count (legacy/global).
 *
 * Backend integration: replace this composable's body with reading
 * `boot.prefetch.relatedCounts` and skip the service calls entirely.
 *
 * @param {() => string} parentModuleRef  Reactive getter for the parent module key.
 * @param {() => string} parentIdRef      Reactive getter for the parent record id.
 * @param {() => any[]}  modulesRef       Reactive getter for `relatedModules.modules`.
 * @param {() => boolean} enabledRef      Reactive getter for `relatedModules.enabled`.
 */
export function useRelatedCounts(parentModuleRef, parentIdRef, modulesRef, enabledRef) {
  const counts = ref({})

  async function refresh() {
    const list = modulesRef() ?? []
    if (!enabledRef() || list.length === 0) {
      counts.value = {}
      return
    }
    const scoped = []
    const unscoped = []
    for (const entry of list) {
      if (typeof entry === 'string') unscoped.push(entry)
      else if (entry?.parentField) scoped.push(entry)
      else if (entry?.key) unscoped.push(entry.key)
    }
    const next = {}
    if (scoped.length && parentIdRef()) {
      const map = await svcFetchRelated(parentModuleRef(), parentIdRef(), scoped)
      Object.assign(next, map)
    }
    await Promise.all(
      unscoped.map(async (key) => {
        try {
          const ids = await fetchSiblingIds(key)
          next[key] = ids.length
        } catch {
          next[key] = null
        }
      })
    )
    counts.value = next
  }

  watch([modulesRef, parentIdRef], refresh, { immediate: true })

  return { counts, refresh }
}
