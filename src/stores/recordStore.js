import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import {
  fetchModuleConfig,
  fetchRecord,
  fetchSiblingContext,
  updateRecord as serviceUpdate,
  deleteRecord as serviceDelete,
} from '../services/recordService.js'
import { ConflictError } from '../services/errors.js'
import { extractHistoryTab } from '../modules/index.js'

/**
 * Canonical shape for sibling context.
 * index is 1-based (matches the UI counter "3 / 47").
 */
const EMPTY_SIBLINGS = { prevId: null, nextId: null, index: 0, total: 0 }

export const useRecordStore = defineStore('record', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  const moduleName = ref(null)
  const moduleConfig = ref(null)
  const currentRecord = ref(null)
  const loading = ref(false)
  const error = ref(null)

  /**
   * Cursor-based navigation context — replaces the old flat siblingIds array.
   * Populated by fetchSiblingContext or injected from boot prefetch.
   * `index` is 1-based (UI shows "3 / 47").
   *
   * @type {import('vue').Ref<{prevId:string|null, nextId:string|null, index:number, total:number}>}
   */
  const siblingContext = ref({ ...EMPTY_SIBLINGS })

  /**
   * The ETag returned by the last fetchRecord / updateRecord call.
   * Sent as `If-Match` on PATCH so the server can detect concurrent edits.
   * null means we have no ETag yet (first load) or mock mode (ignored).
   */
  const etag = ref(null)

  /**
   * When a PATCH returns 409 (ConflictError), the server's current version is
   * stored here. The view surfaces a "conflict" banner with options to overwrite
   * or discard the local changes.
   *
   * @type {import('vue').Ref<object|null>}
   */
  const conflictRecord = ref(null)

  // ── Derived ────────────────────────────────────────────────────────────────
  const currentIndex = computed(() => siblingContext.value.index)
  const recordTotal = computed(() => siblingContext.value.total)

  // ── Actions ────────────────────────────────────────────────────────────────

  /**
   * Load a single record + its module config + sibling context.
   * Config is only re-fetched when the module changes.
   *
   * @param {string} nextModule
   * @param {string} id
   */
  async function loadRecord(nextModule, id) {
    conflictRecord.value = null
    error.value = null
    loading.value = true
    try {
      if (nextModule !== moduleName.value) {
        moduleName.value = nextModule
        moduleConfig.value = extractHistoryTab(await fetchModuleConfig(nextModule))
      }
      const [{ record, etag: newEtag }, siblings] = await Promise.all([
        fetchRecord(nextModule, id),
        fetchSiblingContext(nextModule, id),
      ])
      currentRecord.value = record
      etag.value = newEtag
      siblingContext.value = siblings
    } catch (err) {
      currentRecord.value = null
      siblingContext.value = { ...EMPTY_SIBLINGS }
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  /**
   * Hydrate from the Laravel boot prefetch bundle.
   * Called once at startup by applyBoot when window.__DETAIL_BOOT__.prefetch
   * is present — skips the initial double-fetch on first render.
   *
   * @param {object} prefetch  Matches BootSchema.prefetch shape
   */
  function hydrateFromBoot(prefetch) {
    if (!prefetch) return
    if (prefetch.module) moduleName.value = prefetch.module
    if (prefetch.record) currentRecord.value = prefetch.record
    if (prefetch.siblingContext) {
      siblingContext.value = {
        prevId: prefetch.siblingContext.prevId ?? null,
        nextId: prefetch.siblingContext.nextId ?? null,
        index: prefetch.siblingContext.index ?? 0,
        total: prefetch.siblingContext.total ?? 0,
      }
    }
    // The module config is supplied via boot.layouts → setModuleConfigs.
    // Wire it up here so RecordDetailView can skip fetchModuleConfig too.
    if (prefetch.module && prefetch.moduleConfig) {
      moduleConfig.value = extractHistoryTab(prefetch.moduleConfig)
    }
  }

  /**
   * Returns true when the store is already hydrated with the given record id.
   * RecordDetailView uses this to skip the loadRecord fetch on first navigation
   * when boot prefetch already populated the store.
   *
   * @param {string} module
   * @param {string} id
   * @returns {boolean}
   */
  function isHydrated(module, id) {
    return (
      moduleName.value === module && currentRecord.value?.id === id && moduleConfig.value !== null
    )
  }

  /**
   * Persist an updated record. Sends the current ETag for conflict detection.
   * On 409, stores the server version in `conflictRecord` and re-throws
   * ConflictError so the view can surface a merge prompt.
   *
   * @param {object} updated
   */
  async function saveRecord(updated) {
    conflictRecord.value = null
    try {
      const { record, etag: newEtag } = await serviceUpdate(
        moduleName.value,
        updated.id,
        updated,
        etag.value
      )
      currentRecord.value = record
      if (newEtag) etag.value = newEtag
    } catch (err) {
      if (err instanceof ConflictError) {
        conflictRecord.value = err.serverRecord
      }
      throw err
    }
  }

  /**
   * Accept the server version after a conflict — overwrites local edits.
   * The caller should redirect or re-render from `currentRecord`.
   */
  function resolveConflictAcceptServer() {
    if (!conflictRecord.value) return
    currentRecord.value = conflictRecord.value
    conflictRecord.value = null
  }

  /** Discard the server version — keep local edits, clear conflict state. */
  function resolveConflictKeepLocal() {
    conflictRecord.value = null
  }

  /**
   * Delete the current record. Returns { nextId } — the id to navigate to
   * (the next or previous sibling), or null if no siblings remain.
   *
   * @returns {Promise<{nextId: string|null}>}
   */
  async function removeCurrentRecord() {
    const record = currentRecord.value
    if (!record || !moduleName.value) return { nextId: null }
    await serviceDelete(moduleName.value, record.id)
    const { prevId, nextId } = siblingContext.value
    currentRecord.value = null
    siblingContext.value = { ...EMPTY_SIBLINGS }
    return { nextId: nextId ?? prevId ?? null }
  }

  /**
   * Resolve the id of the prev/next sibling from the cursor context.
   * Returns null if there is no sibling in that direction.
   *
   * @param {'prev'|'next'} direction
   * @returns {string|null}
   */
  function siblingId(direction) {
    return direction === 'prev' ? siblingContext.value.prevId : siblingContext.value.nextId
  }

  return {
    // state
    moduleName,
    moduleConfig,
    currentRecord,
    loading,
    error,
    etag,
    conflictRecord,
    siblingContext,
    // derived
    currentIndex,
    recordTotal,
    // actions
    loadRecord,
    hydrateFromBoot,
    isHydrated,
    saveRecord,
    removeCurrentRecord,
    resolveConflictAcceptServer,
    resolveConflictKeepLocal,
    siblingId,
  }
})
