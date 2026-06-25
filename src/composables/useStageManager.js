import { ref, watch } from 'vue'

/**
 * Stage management — encapsulates stage selection, confirmation, status field
 * sync, and the close-lost branch. All behavior is config-driven via
 * `stagesConfig` (matches `StagesConfig` in configTypes.js).
 *
 * Returns reactive `currentStage` and operations the parent component wires
 * to its modal/save layer:
 *
 *   requestStage(key)      → returns the StageItem to confirm (caller opens modal)
 *   applyStage(key, base)  → returns the next record snapshot with stage applied
 *   resolveStageItem(key)  → look up StageItem by key
 *   applyClosedLost(base, lostReason) → next record with closedLost markers
 *
 * @param {() => object|null|undefined} stagesConfigRef Reactive getter returning the stages config.
 * @param {() => string|null}            initialStageRef Reactive getter for the record's current stage.
 */
export function useStageManager(stagesConfigRef, initialStageRef) {
  const currentStage = ref(initialStageRef() ?? stagesConfigRef()?.items?.[0]?.key ?? null)

  watch(initialStageRef, (val) => {
    currentStage.value = val ?? stagesConfigRef()?.items?.[0]?.key ?? null
  })

  function resolveStageItem(stageKey) {
    return stagesConfigRef()?.items?.find((s) => s.key === stageKey) ?? null
  }

  function requestStage(stageKey) {
    return resolveStageItem(stageKey)
  }

  function applyStage(baseRecord, stageKey) {
    const stage = resolveStageItem(stageKey)
    if (!stage) return baseRecord
    const next = { ...baseRecord, stage: stageKey }
    const cfg = stagesConfigRef()
    const statusField = cfg?.statusField
    if (statusField) {
      const statusMap = cfg?.statusMap ?? {}
      next[statusField] = statusMap[stageKey] ?? stage.label
    }
    currentStage.value = stageKey
    return next
  }

  function applyClosedLost(baseRecord, lostReason) {
    const cfg = stagesConfigRef()
    const next = { ...baseRecord, closedLost: true, lostReason }
    if (cfg?.statusField) {
      next[cfg.statusField] = cfg.closedLostValue ?? 'Closed Lost'
    }
    return next
  }

  return { currentStage, requestStage, applyStage, applyClosedLost, resolveStageItem }
}
