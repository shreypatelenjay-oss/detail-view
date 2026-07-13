/**
 * @typedef {'text'|'email'|'phone'|'url'|'textarea'|'select'|'relate'|'date'|'datetime'|'currency'|'number'} FieldType
 */

/**
 * @typedef {Object} DependsOn
 * Condition that controls whether a field is shown in StageFieldsModal.
 * The field appears only when the referenced parent field is visible AND its current
 * draft value matches. Use `value` for a single match or `values` for multiple.
 * @property {string}   field        - Key of the parent field to watch.
 * @property {*}        [value]      - Show this field when parent equals this value.
 * @property {Array}    [values]     - Show this field when parent equals any of these values.
 */

/**
 * @typedef {Object} MappingRule
 * One auto-populated target produced when a source field changes. The target is
 * filled from a property on the related record the source field points to.
 * @property {string} field - Key of the target field to auto-populate on this record.
 * @property {string} from  - Property on the looked-up related record to copy across.
 */

/**
 * @typedef {Object} FieldMapping
 * Declares that editing this (source) field should auto-populate other fields by
 * looking up the related record it references and copying values across. Used by
 * Inline Edit (see useFieldMapping). Typically set on a `relate` field.
 * @property {MappingRule[]} mapsTo        - Targets to auto-populate from the related record.
 * @property {boolean}       [onlyIfEmpty] - When true, only fill a target that is
 *                                           currently blank (never overwrite user input).
 */

/**
 * @typedef {Object} FieldFormula
 * Marks this field as computed from other fields (e.g. GST, Total Amount). For
 * Inline Edit, both the formula field AND every key in `inputs` are inline-locked:
 * they show a lock + tooltip and must be edited on the full Edit Page, where all
 * inputs are visible together. Recalculation is left to the Edit Page / backend.
 * @property {string[]} inputs - Field keys this value is derived from.
 */

/**
 * @typedef {Object} FieldDef
 * @property {string}      label    - Display label for the field.
 * @property {FieldType}   type     - Input/display type.
 * @property {boolean}     editable - Whether the field can be edited inline.
 * @property {string[]}    [options]   - Dropdown options (required when type is 'select').
 * @property {string}     [currency]  - ISO 4217 currency code for currency fields (e.g. 'USD', 'INR').
 * @property {string}     [relateModule]      - Target module key (required when type is 'relate').
 * @property {string}     [relateLabelField]  - Field on the target record used as its display label
 *                                              (e.g. 'name'). Required when type is 'relate'.
 * @property {boolean}    [required]   - When true, the field must be filled before a stage move can
 *                                       be confirmed in StageFieldsModal.
 * @property {DependsOn}  [dependsOn]  - When set, the field only appears in StageFieldsModal (and
 *                                       inline below its parent during Inline Edit) once the
 *                                       referenced parent field is visible and matches the given
 *                                       value/values. Supports arbitrary nesting depth.
 *                                       NOTE for admins: author a dependent field in the SAME panel
 *                                       as its parent so its inline-expanded editor appears in its
 *                                       natural location.
 * @property {FieldMapping} [mapping]  - When set, editing this field auto-populates other fields
 *                                       from the related record (Inline Edit; see useFieldMapping).
 * @property {FieldFormula} [formula]  - When set, this is a computed field. It and its `inputs` are
 *                                       inline-locked — edited only on the full Edit Page.
 */

/**
 * @typedef {Object} StageItem
 * @property {string}  key       - Unique identifier for the stage.
 * @property {string}  label     - Display label.
 * @property {boolean} celebrate - Whether to show a celebration modal on reaching this stage.
 */

/**
 * @typedef {Object} PanelDef
 * @property {string}   key          - Unique identifier for the panel.
 * @property {'fields'|'activity'|'subPanel'} type - Determines the panel renderer.
 * @property {string}   title        - Panel heading.
 * @property {boolean}  collapsible  - Whether the panel can be collapsed.
 * @property {boolean}  defaultOpen  - Initial collapsed/expanded state.
 * @property {'grid-2'|'grid-1'} [layout] - Column layout (fields panels only).
 * @property {string[]} [fields]     - Ordered field keys to render (fields panels only).
 * @property {string[]} [activityTypes] - Activity type filters (activity panels only).
 * @property {string[]} [subTabs]    - Sub-tab labels shown above the timeline (activity panels only).
 * @property {SubPanelDef} [subPanel] - Sub-panel descriptor (subPanel panels only).
 * @property {CopyAddressMap} [copyAddress] - When set, the panel header shows a "Copy" button
 *           that copies a formatted address AND a "Map" button that opens Google Maps, both built
 *           from these field keys (fields panels only).
 */

/**
 * @typedef {Object} CopyAddressMap
 * Maps address parts to record field keys for the panel's "Copy address" button.
 * All keys are optional; empty/missing parts are skipped when formatting.
 *
 * @property {string} [street]     - Field key for the street line.
 * @property {string} [line2]      - Field key for an optional second street line.
 * @property {string} [city]       - Field key for the city.
 * @property {string} [state]      - Field key for the state/province.
 * @property {string} [postalCode] - Field key for the postal/ZIP code.
 * @property {string} [country]    - Field key for the country.
 */

/**
 * @typedef {Object} SubPanelDef
 * Sub-panel = an embedded list of records from a related module, filtered by
 * the parent record (e.g. "Contacts on this Account", "Activities on this Lead").
 *
 * @property {string}   module       - Related module key (must exist in appModules).
 * @property {string}   parentField  - Field on the related record holding the parent id
 *                                     (e.g. 'leadId' on activities ⇒ filter by record.id).
 * @property {string[]} columns      - Ordered field keys (from the related module's `fields`)
 *                                     shown as columns in the sub-panel list.
 * @property {string}   [labelField] - Field on the related record used as its display label.
 * @property {number}   [pageSize]   - Page size for the sub-panel list. Defaults to 10.
 * @property {boolean}  [allowCreate] - Whether to show an inline "+ Create" button.
 * @property {boolean}  [allowLink]   - Whether to show an "Add existing" / link button.
 * @property {string}   [emptyText]  - Override the default empty-state copy.
 */

/**
 * @typedef {Object} TabDef
 * @property {string}     key    - Unique identifier for the tab.
 * @property {string}     label  - Display label.
 * @property {PanelDef[]} panels - Ordered list of panels rendered under this tab.
 */

/**
 * @typedef {Object} LeftPanelConfig
 * @property {string}   avatarField    - Field key used to derive the avatar initials/image.
 * @property {string[]} aboutFields    - Ordered field keys shown in the "About" section.
 * @property {('whatsapp'|'email'|'call'|'sms')[]} [actionButtons] - Quick-action buttons to display.
 * @property {boolean}  showTags       - Whether the tag row is visible.
 * @property {boolean}  showComments   - Whether the comments section is visible.
 * @property {boolean}  showCheckin    - Whether the check-in/check-out button is visible.
 */

/**
 * @typedef {Object} StagesConfig
 * @property {boolean}     enabled          - Whether the stage bar is rendered.
 * @property {StageItem[]} items            - Ordered list of stages.
 * @property {string|null} celebrationStage - Key of the stage that triggers the celebration modal.
 * @property {string}      [statusField]    - Optional record field kept in sync with stage changes.
 * @property {Record<string, string>} [statusMap] - Optional map of stage key to stored status value.
 * @property {string}      [closedLostValue] - Optional status value written when the record is marked closed lost.
 * @property {string[]}   [lostReasons]     - Dropdown options shown in the Close Lost modal. Falls back to built-in defaults if omitted.
 */

/**
 * @typedef {Object} RelatedModuleEntry
 * @property {string} key         Related module key.
 * @property {string} [parentField] Field on the related record holding the parent record's id.
 *                                  When provided, counts are parent-scoped via the API;
 *                                  otherwise the total module count is shown.
 * @property {boolean} [createOnly] When true, the entry's hover actions show only the create (+)
 *                                  button (the select/search button is hidden). The row still opens
 *                                  the related-list drawer and shows its count (e.g. Attachments).
 */

/**
 * @typedef {Object} RelatedModulesConfig
 * @property {boolean} enabled - Whether the related-modules panel is shown.
 * @property {(string|RelatedModuleEntry)[]} modules - Module identifiers to list.
 *           Strings are accepted for backwards compatibility (no parent scoping).
 */

/**
 * @typedef {Object} QuickInsightsConfig
 * Maps QuickInsights' generic slots to per-module record field names. Without
 * this, modules that use `closeDate` / `owner` (instead of `followUpDate` /
 * `assignedTo`) would render blank.
 *
 * @property {boolean} [enabled]            Render the panel at all. Defaults true.
 * @property {string}  [followUpField]      Default 'followUpDate'.
 * @property {string}  [followUpTypeField]  Default 'followUpType'.
 * @property {string}  [followUpTimeField]  Default 'followUpTime'.
 * @property {string}  [assignedField]      Default 'assignedTo'.
 * @property {string}  [assignedLabel]      Row label for the owner. Default 'Assigned To'.
 * @property {string}  [lastContactedField] Default 'lastContacted'.
 * @property {string}  [lastActivityField]  Default 'lastActivityDesc'.
 */

/**
 * @typedef {Object} RightPanelConfig
 * @property {RelatedModulesConfig}  relatedModules
 * @property {QuickInsightsConfig}   [quickInsights]
 */

/**
 * @typedef {Object} SlaTimerDef
 * @property {string} key          - Unique identifier for the timer.
 * @property {string} label        - Short pill label (e.g. 'Response', 'Resolution').
 * @property {string} deadlineField - Record field holding the deadline (date/datetime).
 */

/**
 * @typedef {Object} HeaderSlaConfig
 * Compact, live-ticking SLA timers + a status pill shown in the detail header.
 * Omit the whole block for modules that have no SLAs — nothing renders.
 *
 * @property {SlaTimerDef[]} timers        - Countdown timers to display.
 * @property {string}        [statusField] - Record field used for the status pill.
 * @property {Record<string,'red'|'green'|'amber'|'gray'>} [statusColors]
 *                                           - Maps a status value to a pill color.
 * @property {number}        [maxVisible]  - Inline timer pills before overflowing
 *                                           into the "+N" popup. Defaults to 2.
 */

/**
 * @typedef {Object} ModuleConfig
 *
 * Boot-object mapping (Laravel → frontend):
 *   boot.layout      → { tabs, leftPanel, rightPanel, stages }
 *   boot.fieldDefs   → fields                  (same shape: Record<string, FieldDef>)
 *   boot.subPanels   → embedded as `subPanel` descriptors inside tabs[].panels[]
 *                       where panel.type === 'subPanel'
 *
 * @property {string}                      module           - Internal module identifier (e.g. 'leads').
 * @property {string}                      moduleLabel      - Singular display name (e.g. 'Lead').
 * @property {string}                      pluralLabel      - Plural display name (e.g. 'Leads').
 * @property {string}                      recordLabelField - Field key used as the page/breadcrumb title.
 * @property {LeftPanelConfig}             leftPanel
 * @property {StagesConfig}                stages
 * @property {TabDef[]}                    tabs
 * @property {TabDef}                      [historyTab]     - The History (activity timeline) view, shown
 *                                                            via a standalone button before the tab bar.
 *                                                            Populated by extractHistoryTab(), not authored.
 * @property {RightPanelConfig}            rightPanel
 * @property {HeaderSlaConfig}             [headerSla]      - Optional SLA timers + status pill in the header.
 * @property {Record<string, FieldDef>}    fields           - Map of field key → field definition.
 *                                                            Equivalent to Laravel's `fieldDefs`.
 */
