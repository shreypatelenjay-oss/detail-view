import { ref, watch } from 'vue'
import { fetchFilteredRecords } from '../services/recordService.js'

/**
 * Resolve one preview record per related module for the current record.
 *
 * Mirrors useRelatedCounts: scoped entries (with `parentField`) fetch a record
 * actually linked to the parent; bare-string / unscoped entries fall back to the
 * first record in the module (consistent with how its count is computed).
 *
 * Backend integration: this issues one request per module. It can later be
 * folded into a single prefetch (see the note in useRelatedCounts.js); kept
 * separate here to avoid disturbing the counts path.
 *
 * @param {() => string} parentModuleRef  Reactive getter for the parent module key.
 * @param {() => string} parentIdRef      Reactive getter for the parent record id.
 * @param {() => any[]}  modulesRef        Reactive getter for `relatedModules.modules`.
 * @param {() => boolean} enabledRef       Reactive getter for `relatedModules.enabled`.
 */
export function useRelatedPreviews(parentModuleRef, parentIdRef, modulesRef, enabledRef) {
  const previews = ref({})
  const loading = ref(false)

  async function refresh() {
    const list = modulesRef() ?? []
    if (!enabledRef() || list.length === 0) {
      previews.value = {}
      return
    }
    loading.value = true
    const next = {}
    await Promise.all(
      list.map(async (entry) => {
        const key = typeof entry === 'string' ? entry : entry?.key
        if (!key) return
        const parentField = typeof entry === 'object' ? entry?.parentField : null
        try {
          const opts =
            parentField && parentIdRef()
              ? { field: parentField, value: parentIdRef(), pageSize: 1 }
              : { pageSize: 1 }
          const result = await fetchFilteredRecords(key, opts)
          next[key] = result.rows?.[0] ?? null
        } catch {
          next[key] = null
        }
      })
    )
    previews.value = next
    loading.value = false
  }

  watch([modulesRef, parentIdRef], refresh, { immediate: true })

  return { previews, loading, refresh }
}
