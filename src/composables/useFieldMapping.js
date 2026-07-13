import { fetchRecord } from '../services/recordService.js'

/**
 * Field mapping for Inline Edit.
 *
 * When a source field with a `mapping` config is edited (typically a `relate`
 * field), the related record it now points to is looked up and the configured
 * target fields are auto-populated from it — so editing e.g. "Contact" can fill
 * "Phone" and "Email" in the same save.
 *
 * @param {() => import('../modules/configTypes.js').ModuleConfig} getConfig
 *        Accessor returning the current module config (reactive-friendly).
 */
export function useFieldMapping(getConfig) {
  /**
   * Resolve the extra changes produced by editing `fieldKey` to `newValue`.
   *
   * @param {string} fieldKey  The field that was edited.
   * @param {*} newValue       Its new value (for relate fields, the related id).
   * @param {Record<string, *>} record  The current record (for onlyIfEmpty checks).
   * @returns {Promise<{changes: Record<string, *>, mappedKeys: string[]}>}
   *          `changes` excludes the source field itself; `mappedKeys` lists the
   *          targets that were actually populated.
   */
  async function resolveMapping(fieldKey, newValue, record) {
    const empty = { changes: {}, mappedKeys: [] }
    const cfg = getConfig?.()
    const def = cfg?.fields?.[fieldKey]
    const mapping = def?.mapping
    if (!mapping?.mapsTo?.length) return empty

    // Resolve the related id for relate sources (value may be [id] or id).
    const relatedId = Array.isArray(newValue) ? newValue[0] : newValue
    if (!relatedId || !def.relateModule) return empty

    let related
    try {
      const res = await fetchRecord(def.relateModule, relatedId)
      related = res?.record ?? res // tolerate either {record} or a bare record
    } catch {
      return empty
    }
    if (!related) return empty

    const changes = {}
    const mappedKeys = []
    for (const rule of mapping.mapsTo) {
      if (!rule?.field || !rule?.from) continue
      const incoming = related[rule.from]
      if (incoming === undefined || incoming === null || incoming === '') continue
      if (mapping.onlyIfEmpty) {
        const current = record?.[rule.field]
        const isBlank =
          current === undefined ||
          current === null ||
          current === '' ||
          (Array.isArray(current) && current.length === 0)
        if (!isBlank) continue
      }
      changes[rule.field] = incoming
      mappedKeys.push(rule.field)
    }
    return { changes, mappedKeys }
  }

  return { resolveMapping }
}
