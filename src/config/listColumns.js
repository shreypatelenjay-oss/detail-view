/**
 * Shared per-module list-column config.
 *
 * Single source of truth for which record fields represent a module in compact
 * list/preview contexts, plus their human-readable labels. Consumed by:
 *   - ModuleSelectDrawer.vue  (full record table)
 *   - RelatedModules.vue      (inline preview record in the right panel)
 *
 * Field names match the seed/record data shape.
 */

export const LIST_COLUMNS = {
  leads:         ['firstName', 'lastName', 'company', 'leadStatus', 'leadOwner'],
  contacts:      ['fullName', 'email', 'phone', 'accountName', 'contactOwner'],
  opportunities: ['dealName', 'accountName', 'amount', 'stage', 'closeDate'],
  accounts:      ['accountName', 'industry', 'accountStatus', 'relationshipManager'],
  bugs:          ['title', 'severity', 'bugStatus', 'assignee', 'dueDate'],
}

export const COLUMN_LABELS = {
  firstName: 'First Name', lastName: 'Last Name', company: 'Company',
  leadStatus: 'Status', leadOwner: 'Owner',
  fullName: 'Full Name', email: 'Email', phone: 'Phone',
  accountName: 'Account Name', contactOwner: 'Contact Owner',
  dealName: 'Deal Name', amount: 'Amount', stage: 'Stage', closeDate: 'Close Date',
  industry: 'Industry', accountStatus: 'Status', relationshipManager: 'Manager',
  title: 'Title', severity: 'Severity', bugStatus: 'Status', assignee: 'Assigned To',
  dueDate: 'Due Date',
  id: 'ID',
}

// Fields never useful as a preview value (internal / non-scalar).
const PREVIEW_SKIP_FIELDS = new Set([
  'id', 'avatar', 'tags', 'activities', 'comments', 'createdAt', 'updatedAt',
])

/** Title-case a camelCase / snake_case key as a fallback label. */
export function prettifyFieldKey(key = '') {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

/**
 * Resolve the main fields to show for a module preview.
 *
 * Prefers the configured LIST_COLUMNS for the module; otherwise derives a
 * heuristic from the record itself — the first scalar, non-empty, non-internal
 * fields — so unmapped modules (attachments, quotations, …) still render.
 *
 * @param {string} moduleKey
 * @param {object} [record]  Used only for the heuristic fallback.
 * @param {number} [max]     Maximum number of fields to return.
 * @returns {string[]}
 */
export function getPreviewFields(moduleKey, record = null, max = 4) {
  const mapped = LIST_COLUMNS[moduleKey]
  if (mapped?.length) return mapped.slice(0, max)
  if (!record) return []
  const fields = []
  for (const [key, value] of Object.entries(record)) {
    if (PREVIEW_SKIP_FIELDS.has(key)) continue
    if (value == null || value === '') continue
    if (typeof value === 'object') continue
    fields.push(key)
    if (fields.length >= max) break
  }
  return fields
}
