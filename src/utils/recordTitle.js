/**
 * Resolve the human-facing title for a record.
 *
 * Prefers `config.recordTitleFields` (an ordered array of field keys joined with
 * a space, e.g. ['firstName', 'lastName'] → "Priya Sharma"). Falls back to the
 * legacy single `config.recordLabelField`, then to the module label. Keeping the
 * fallback chain means modules without `recordTitleFields` are unaffected.
 *
 * @param {Record<string, unknown>} record
 * @param {{ recordTitleFields?: string[], recordLabelField?: string, moduleLabel?: string }} config
 * @returns {string}
 */
export function resolveRecordTitle(record, config) {
  if (!record || !config) return ''

  const fields = config.recordTitleFields
  if (Array.isArray(fields) && fields.length) {
    const joined = fields
      .map((key) => record[key])
      .filter((v) => v !== null && v !== undefined && v !== '')
      .join(' ')
      .trim()
    if (joined) return joined
  }

  const single = config.recordLabelField ? record[config.recordLabelField] : null
  return single || config.moduleLabel || ''
}
