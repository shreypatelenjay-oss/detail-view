/**
 * Dependent-field expansion shared by StageFieldsModal (stage moves) and InfoCard
 * (Inline Edit). A field with `dependsOn` becomes visible once its parent field is
 * already visible AND the parent's current value matches the condition.
 *
 * @param {Record<string, import('../modules/configTypes.js').FieldDef>} fieldDefs
 *        Full field registry for the module.
 * @param {string[]} baseKeys  Keys that are always visible (the starting set).
 * @param {Record<string, *>} values  Current values keyed by field — drafts or record.
 * @returns {string[]} baseKeys plus every dependent whose condition is satisfied,
 *          expanded recursively (a dependent can itself reveal further dependents).
 */
export function expandDependentFields(fieldDefs, baseKeys, values) {
  const result = [...(baseKeys ?? [])]
  let changed = true
  while (changed) {
    changed = false
    for (const [key, def] of Object.entries(fieldDefs ?? {})) {
      if (result.includes(key)) continue
      if (!def?.dependsOn) continue
      const { field, value, values: allowed } = def.dependsOn
      if (!result.includes(field)) continue
      const parentVal = values?.[field]
      const matches = Array.isArray(allowed)
        ? allowed.includes(parentVal)
        : parentVal === value
      if (matches) {
        result.push(key)
        changed = true
      }
    }
  }
  return result
}
