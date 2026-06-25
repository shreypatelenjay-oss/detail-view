import { computed } from 'vue'
import { appConfig } from '../config/appConfig.js'

/**
 * Permission resolver — reads `appConfig.permissions` (populated at boot from
 * Laravel) and exposes consistent gates for every UI surface that mutates,
 * deletes, or is otherwise privileged.
 *
 * Frontend gating is a UX hint — the backend MUST enforce the same rules.
 * A determined user with dev tools can always bypass the UI; the API cannot
 * trust the client.
 *
 * Permission shape (Laravel-supplied):
 *
 * permissions = {
 *   // Coarse module-level capabilities
 *   'leads.view':    true,
 *   'leads.update':  true,
 *   'leads.delete':  false,
 *   'leads.create':  true,
 *
 *   // Field-level overrides (deny-by-exception)
 *   fields: {
 *     leads: {
 *       ssn: { edit: false },
 *       revenue: { view: false },
 *     }
 *   },
 *
 *   // Stage transition matrix (optional — defaults to 'leads.update')
 *   stages: {
 *     leads: { 'closed_won': false }
 *   },
 *
 *   // Action button visibility (optional)
 *   actions: {
 *     leads: { whatsapp: true, sms: false },
 *   },
 * }
 *
 * When `appConfig.permissions` is null/undefined (dev mode, no boot), every
 * gate returns `true` — the SPA continues to work standalone against mocks.
 */

/**
 * @returns {{
 *   can:        (action: string) => boolean,
 *   canEdit:    (module: string, fieldKey: string, fieldDefEditable: boolean) => boolean,
 *   canView:    (module: string, fieldKey: string) => boolean,
 *   canStage:   (module: string, stageKey: string) => boolean,
 *   canAction:  (module: string, actionKey: string) => boolean,
 *   canDelete:  (module: string) => boolean,
 *   canCreate:  (module: string) => boolean,
 *   canUpdate:  (module: string) => boolean,
 *   permissions: import('vue').ComputedRef<object|null>,
 * }}
 */
export function usePermissions() {
  const permissions = computed(() => appConfig.permissions ?? null)

  // Open by default — when no permission set is loaded, the SPA behaves as
  // a single-user dev tool. Production callers must populate `appConfig.permissions`.
  function isOpen() {
    return permissions.value === null || permissions.value === undefined
  }

  function can(action) {
    if (isOpen()) return true
    return permissions.value?.[action] === true
  }

  function canUpdate(moduleName) {
    return can(`${moduleName}.update`)
  }

  function canDelete(moduleName) {
    return can(`${moduleName}.delete`)
  }

  function canCreate(moduleName) {
    return can(`${moduleName}.create`)
  }

  function canView(moduleName, fieldKey) {
    if (isOpen()) return true
    const fieldOverride = permissions.value?.fields?.[moduleName]?.[fieldKey]
    if (fieldOverride && fieldOverride.view === false) return false
    return can(`${moduleName}.view`)
  }

  /**
   * Field-level edit gate. Combines the module-level update permission, the
   * field's own `editable` flag from config, and any field-level override.
   */
  function canEdit(moduleName, fieldKey, fieldDefEditable) {
    if (!fieldDefEditable) return false
    if (isOpen()) return true
    if (!canUpdate(moduleName)) return false
    const override = permissions.value?.fields?.[moduleName]?.[fieldKey]
    if (override && override.edit === false) return false
    return true
  }

  function canStage(moduleName, stageKey) {
    if (isOpen()) return true
    if (!canUpdate(moduleName)) return false
    const stageOverride = permissions.value?.stages?.[moduleName]?.[stageKey]
    if (stageOverride === false) return false
    return true
  }

  function canAction(moduleName, actionKey) {
    if (isOpen()) return true
    const actionMap = permissions.value?.actions?.[moduleName]
    if (actionMap && actionKey in actionMap) return actionMap[actionKey] === true
    // Fall back to module-level update — sending a WhatsApp/email logs an
    // activity, which counts as a write.
    return canUpdate(moduleName)
  }

  return {
    permissions,
    can,
    canEdit,
    canView,
    canStage,
    canAction,
    canDelete,
    canCreate,
    canUpdate,
  }
}
