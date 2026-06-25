import { z } from 'zod'

/**
 * Runtime contract for `window.__DETAIL_BOOT__`.
 *
 * The schema is intentionally permissive: every top-level section is optional
 * because Laravel may ship the SPA in dev mode (no boot at all), embed mode
 * (partial boot), or full mode. The shape, when present, must match — wrong
 * field types fail loudly at startup rather than blanking a watcher five
 * components deep.
 *
 * Use this both at boot (`applyBoot`) and as a contract document for the
 * Laravel team — the schema IS the contract.
 */

// Reusable primitives ────────────────────────────────────────────────────────
const FieldType = z.enum([
  'text',
  'email',
  'phone',
  'url',
  'textarea',
  'select',
  'relate',
  'date',
  'datetime',
  'currency',
  'number',
])

const FieldDef = z
  .object({
    label: z.string(),
    type: FieldType,
    editable: z.boolean(),
    options: z.array(z.string()).optional(),
    currency: z.string().length(3).optional(),
    relateModule: z.string().optional(),
    relateLabelField: z.string().optional(),
  })
  .passthrough()

const StageItem = z
  .object({
    key: z.string(),
    label: z.string(),
    celebrate: z.boolean().optional(),
  })
  .passthrough()

const SubPanelDef = z
  .object({
    module: z.string(),
    parentField: z.string(),
    columns: z.array(z.string()).default([]),
    labelField: z.string().optional(),
    pageSize: z.number().int().positive().optional(),
    allowCreate: z.boolean().optional(),
    allowLink: z.boolean().optional(),
    emptyText: z.string().optional(),
  })
  .passthrough()

const PanelDef = z
  .object({
    key: z.string(),
    type: z.enum(['fields', 'activity', 'subPanel']),
    title: z.string().optional(),
    collapsible: z.boolean().optional(),
    defaultOpen: z.boolean().optional(),
    layout: z.enum(['grid-1', 'grid-2']).optional(),
    fields: z.array(z.string()).optional(),
    activityTypes: z.array(z.string()).optional(),
    subTabs: z.array(z.string()).optional(),
    subPanel: SubPanelDef.optional(),
  })
  .passthrough()

const TabDef = z
  .object({
    key: z.string(),
    label: z.string(),
    panels: z.array(PanelDef).default([]),
  })
  .passthrough()

const RelatedModuleEntry = z.union([
  z.string(),
  z
    .object({
      key: z.string(),
      parentField: z.string().optional(),
    })
    .passthrough(),
])

const ModuleConfig = z
  .object({
    module: z.string(),
    moduleLabel: z.string(),
    pluralLabel: z.string(),
    recordLabelField: z.string(),
    leftPanel: z.object({}).passthrough().optional(),
    stages: z
      .object({
        enabled: z.boolean().optional(),
        items: z.array(StageItem).optional(),
        celebrationStage: z.string().nullable().optional(),
        statusField: z.string().optional(),
        statusMap: z.record(z.string()).optional(),
        closedLostValue: z.string().optional(),
        lostReasons: z.array(z.string()).optional(),
      })
      .passthrough()
      .optional(),
    tabs: z.array(TabDef).default([]),
    rightPanel: z
      .object({
        relatedModules: z
          .object({
            enabled: z.boolean(),
            modules: z.array(RelatedModuleEntry).default([]),
          })
          .passthrough()
          .optional(),
        quickInsights: z
          .object({
            enabled: z.boolean().optional(),
            followUpField: z.string().optional(),
            followUpTypeField: z.string().optional(),
            followUpTimeField: z.string().optional(),
            assignedField: z.string().optional(),
            lastContactedField: z.string().optional(),
            lastActivityField: z.string().optional(),
          })
          .passthrough()
          .optional(),
      })
      .passthrough()
      .optional(),
    fields: z.record(FieldDef).default({}),
  })
  .passthrough()

const AppModule = z
  .object({
    key: z.string(),
    label: z.string(),
    pluralLabel: z.string(),
    icon: z.string(),
    color: z.string(),
    bg: z.string(),
    nav: z.boolean().default(false),
    navOrder: z.number().int().optional(),
    routable: z.boolean().optional(),
  })
  .passthrough()

const CrmUser = z
  .object({
    name: z.string(),
    role: z.string().optional(),
    handle: z.string(),
    bg: z.string().optional(),
    color: z.string().optional(),
  })
  .passthrough()

const Permissions = z
  .object({
    // Free-form map of permission strings the frontend checks.
    // e.g. { 'leads.update': true, 'leads.delete': false, fields: { leads: { ssn: { edit: false } } } }
  })
  .passthrough()

const AppConfig = z
  .object({
    locale: z.string().optional(),
    currency: z.string().length(3).optional(),
    timezone: z.string().optional(),
    dateFormat: z.enum(['short', 'medium', 'long', 'full']).optional(),
    basePath: z.string().optional(),
    featureFlags: z.record(z.boolean()).optional(),
    permissions: Permissions.optional(),
  })
  .passthrough()

// Top-level boot payload ─────────────────────────────────────────────────────
export const BootSchema = z
  .object({
    app: AppConfig.optional(),
    modules: z.record(AppModule).optional(),
    layouts: z.record(ModuleConfig).optional(),
    users: z.array(CrmUser).optional(),
    prefetch: z
      .object({
        module: z.string().optional(),
        id: z.string().optional(),
        record: z.record(z.any()).optional(),
        siblingContext: z
          .object({
            prevId: z.string().nullable().optional(),
            nextId: z.string().nullable().optional(),
            index: z.number().int().optional(),
            total: z.number().int().optional(),
          })
          .passthrough()
          .optional(),
        relatedCounts: z.record(z.number().int()).optional(),
        subPanels: z.record(z.array(z.record(z.any()))).optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough()

/**
 * Validate a boot payload. Returns parsed data on success; throws on failure
 * with a developer-readable message identifying the offending path.
 *
 * @param {unknown} payload
 * @returns {z.infer<typeof BootSchema>}
 */
export function parseBoot(payload) {
  const result = BootSchema.safeParse(payload)
  if (!result.success) {
    const issues = result.error.issues
      .slice(0, 5)
      .map((i) => `  • ${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('\n')
    const more =
      result.error.issues.length > 5 ? `\n  …and ${result.error.issues.length - 5} more` : ''
    throw new Error(`Invalid window.__DETAIL_BOOT__ payload:\n${issues}${more}`)
  }
  return result.data
}
