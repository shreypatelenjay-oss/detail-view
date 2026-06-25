import { ref, reactive, computed } from 'vue'

/**
 * Per-section bulk-edit state. Each field section (the About panel, each
 * InfoCard) owns its own instance. Snapshots the editable field values into a
 * draft on `begin`, receives live edits via `setField`, and `collectChanges`
 * returns only the keys whose value actually changed — so a save emits a
 * minimal diff and produces a single record update.
 */
function valuesEqual(a, b) {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => x === b[i])
  }
  return false
}

export function useBulkEdit() {
  const active = ref(false)
  const draft = reactive({}) // key -> latest edited value
  let original = {} // key -> snapshot taken at begin()

  function begin(keys, record) {
    original = {}
    for (const key of Object.keys(draft)) delete draft[key]
    for (const key of keys) {
      const v = record?.[key]
      const snap = Array.isArray(v) ? [...v] : v
      original[key] = snap
      draft[key] = snap
    }
    active.value = true
  }

  function setField(key, value) {
    if (active.value) draft[key] = value
  }

  function collectChanges() {
    const changes = {}
    for (const key of Object.keys(draft)) {
      if (!valuesEqual(draft[key], original[key])) changes[key] = draft[key]
    }
    return changes
  }

  const changedCount = computed(() => Object.keys(collectChanges()).length)

  function cancel() {
    active.value = false
    for (const key of Object.keys(draft)) delete draft[key]
    original = {}
  }

  return { active, draft, begin, setField, collectChanges, changedCount, cancel }
}
