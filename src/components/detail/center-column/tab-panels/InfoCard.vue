<script setup>
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import FieldRenderer from './FieldRenderer.vue'
import { usePermissions } from '../../../../composables/usePermissions.js'
import { formatAddress } from '../../../../utils/address.js'
import { expandDependentFields } from '../../../../utils/dependentFields.js'

const props = defineProps({
  title: { type: String, required: true },
  collapsible: { type: Boolean, default: true },
  defaultOpen: { type: Boolean, default: true },
  layout: { type: String, default: 'grid-2' },
  fieldKeys: { type: Array, required: true },
  fieldDefs: { type: Object, required: true },
  record: { type: Object, required: true },
  module: { type: String, default: '' },
  copyAddress: { type: Object, default: null },
})

const { t } = useI18n()
const { canEdit, canView } = usePermissions()

function fieldVisible(key) {
  if (!canView(props.module, key)) return false
  // A dependent field shows as its own cell only once the record already
  // satisfies its condition. Until then it surfaces inline under its parent
  // during edit (and is staged via `pending`), so hide the standalone cell to
  // avoid a duplicate. While its parent is being edited inline we also hide the
  // saved cell so the inline editor below the parent is the single entry point.
  const dep = props.fieldDefs[key]?.dependsOn
  if (dep) {
    if (dep.field in pending) return false
    const cond = expandDependentFields(props.fieldDefs, [dep.field], props.record)
    return cond.includes(key)
  }
  return true
}

function fieldEditable(key) {
  if (formulaLockedKeys.value.has(key)) return false
  const def = props.fieldDefs[key]
  return canEdit(props.module, key, !!def?.editable)
}

// ── Formula lock ─────────────────────────────────────────────────────────────
// A field is inline-locked if it is a formula field, or if it is listed as an
// input of some other formula field. Both must be edited on the full Edit Page.
const formulaLockedKeys = computed(() => {
  const locked = new Set()
  for (const [key, def] of Object.entries(props.fieldDefs ?? {})) {
    if (def?.formula?.inputs) {
      locked.add(key)
      for (const input of def.formula.inputs) locked.add(input)
    }
  }
  return locked
})

function fieldLocked(key) {
  return formulaLockedKeys.value.has(key)
}

const emit = defineEmits(['update-field', 'update-fields'])

const open = ref(props.defaultOpen)

// ── Inline dependent-field expansion ─────────────────────────────────────────
// While a parent field is being edited inline, the value it produces can reveal
// a dependent (e.g. competitor = 'Other' ⇒ "Specify Competitor"). We stage the
// parent's pending value here so the dependent renders right below it, collect
// the dependent's value, then commit parent + dependent in one batched save.
const pending = reactive({}) // fieldKey → staged value awaiting its dependents
const dependentDrafts = reactive({}) // dependentKey → its entered value

// Effective values = record overlaid with anything currently staged, used to
// evaluate dependsOn conditions live.
const effectiveValues = computed(() => ({ ...props.record, ...pending }))

// For a given trigger field, the dependent keys revealed *by its pending value*
// that are not already part of this panel's own field list.
function dependentsFor(triggerKey) {
  if (!(triggerKey in pending)) return []
  const expanded = expandDependentFields(props.fieldDefs, [triggerKey], effectiveValues.value)
  return expanded.filter(
    (k) => k !== triggerKey && props.fieldDefs[k]?.dependsOn?.field === triggerKey
  )
}

function clearPending(triggerKey) {
  delete pending[triggerKey]
  for (const k of Object.keys(dependentDrafts)) delete dependentDrafts[k]
}

function onFieldUpdate(key, value) {
  // No mapping/dependents: stage nothing, emit the single update as before.
  // Does this field's new value reveal any dependents?
  pending[key] = value
  const deps = dependentsFor(key)
  if (deps.length === 0) {
    // Mapping is resolved upstream (DetailPage); emit the plain single update.
    clearPending(key)
    emit('update-field', { key, value })
    return
  }
  // Seed dependent drafts from current record values so unchanged ones persist.
  for (const dep of deps) {
    if (!(dep in dependentDrafts)) dependentDrafts[dep] = props.record[dep] ?? null
  }
}

function dependentsReady(triggerKey) {
  return dependentsFor(triggerKey).every((dep) => {
    if (!props.fieldDefs[dep]?.required) return true
    const v = dependentDrafts[dep]
    return v !== null && v !== undefined && v !== ''
  })
}

function commitWithDependents(triggerKey) {
  if (!dependentsReady(triggerKey)) return
  const changes = { [triggerKey]: pending[triggerKey] }
  for (const dep of dependentsFor(triggerKey)) changes[dep] = dependentDrafts[dep]
  clearPending(triggerKey)
  emit('update-fields', changes)
}

function onDependentUpdate(depKey, value) {
  dependentDrafts[depKey] = value
}

// Check if a field should span the full grid width (textarea / non-grid-2)
function isFullWidth(key) {
  const def = props.fieldDefs[key]
  return def?.type === 'textarea' || props.layout !== 'grid-2'
}

// ── Copy address ────────────────────────────────────────────────────────────
const formattedAddress = computed(() =>
  props.copyAddress ? formatAddress(props.record, props.copyAddress) : ''
)
const addressCopied = ref(false)

function copyAddressToClipboard() {
  if (!formattedAddress.value) return
  navigator.clipboard.writeText(formattedAddress.value).catch(() => {})
  addressCopied.value = true
  setTimeout(() => {
    addressCopied.value = false
  }, 1500)
}
</script>

<template>
  <div class="card">
    <!-- Header -->
    <div
      class="card-header"
      :style="open ? 'border-radius: 14px 14px 0 0' : 'border-radius: 14px'"
      @click="collapsible && (open = !open)"
    >
      <div class="card-bar" />
      <span class="card-title">{{ title }}</span>
      <button
        v-if="formattedAddress"
        class="card-bulk-btn"
        :class="{ 'card-bulk-btn--copied': addressCopied }"
        :title="addressCopied ? t('common.copied') : t('common.copy')"
        @click.stop="copyAddressToClipboard"
      >
        <i :class="addressCopied ? 'pi pi-check' : 'pi pi-copy'" aria-hidden="true"></i>
        <span>{{ addressCopied ? t('common.copied') : t('common.copy') }}</span>
      </button>
      <i
        v-if="collapsible"
        class="card-toggle-icon pi pi-chevron-down"
        :class="{ collapsed: !open }"
      ></i>
    </div>

    <!-- Body -->
    <div class="card-body" :class="{ collapsed: !open }">
      <div class="card-body-inner">
        <div class="info-grid">
          <template v-for="key in fieldKeys" :key="key">
            <div v-show="fieldVisible(key)" class="info-cell">
              <div class="lbl">{{ fieldDefs[key]?.label ?? key }}</div>
              <div
                class="val"
                :class="{ link: fieldDefs[key]?.type === 'url' || fieldDefs[key]?.type === 'email' }"
              >
                <FieldRenderer
                  :field-key="key"
                  :field-def="fieldDefs[key] ?? { type: 'text', editable: false }"
                  :value="record[key]"
                  :editable="fieldEditable(key)"
                  :locked="fieldLocked(key)"
                  :verified-at="
                    fieldDefs[key]?.verifiedAtKey ? record[fieldDefs[key].verifiedAtKey] : null
                  "
                  @update="onFieldUpdate(key, $event)"
                />
              </div>

              <!-- Inline dependent fields revealed by this field's pending value.
                   Authored guidance: keep dependents in the same panel as the parent. -->
              <div v-if="dependentsFor(key).length" class="dependent-block">
                <div v-for="dep in dependentsFor(key)" :key="dep" class="dependent-row">
                  <div class="lbl">
                    {{ fieldDefs[dep]?.label ?? dep }}
                    <span v-if="fieldDefs[dep]?.required" class="dependent-required">*</span>
                  </div>
                  <FieldRenderer
                    :field-key="dep"
                    :field-def="fieldDefs[dep] ?? { type: 'text', editable: true }"
                    :value="dependentDrafts[dep]"
                    :editable="fieldEditable(dep)"
                    @update="onDependentUpdate(dep, $event)"
                  />
                </div>
                <div class="dependent-actions">
                  <button class="dependent-cancel" @click="clearPending(key)">
                    {{ t('common.cancel') }}
                  </button>
                  <button
                    class="dependent-save"
                    :disabled="!dependentsReady(key)"
                    :title="!dependentsReady(key) ? t('record.fillRequired') : undefined"
                    @click="commitWithDependents(key)"
                  >
                    {{ t('common.save') }}
                  </button>
                </div>
              </div>
            </div>
          </template>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.card {
  background: var(--crm-surface);
  border-radius: var(--crm-radius-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  width: 100%;
  min-width: 0;
  overflow: visible;
}

.card-header {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-5);
  cursor: pointer;
  user-select: none;
  transition: background 0.15s;
}

.card-header:hover {
  background: #fafbff;
}

.card-bar {
  width: 3px;
  height: 1.125rem;
  background: var(--crm-accent);
  border-radius: var(--crm-radius);
  flex-shrink: 0;
}

.card-title {
  font-size: var(--crm-text-lg);
  font-weight: var(--crm-fw-bold);
  color: var(--crm-text-primary);
  letter-spacing: -0.01em;
  flex: 1;
  min-width: 0;
}

.card-toggle-icon {
  color: #94a3b8;
  flex-shrink: 0;
  transition: transform 0.2s ease;
  font-size: var(--crm-text-sm);
}

.card-toggle-icon.collapsed {
  transform: rotate(-90deg);
}

/* Copy address button */
.card-bulk-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  padding: 3px 9px;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius);
  background: var(--crm-surface);
  color: var(--crm-text-label);
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-semi);
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;
}

.card-bulk-btn:hover {
  background: var(--crm-accent-light);
  border-color: rgba(99, 102, 241, 0.35);
  color: var(--crm-accent-hover);
}

.card-bulk-btn .pi {
  font-size: var(--crm-text-xs);
}

.card-bulk-btn--copied,
.card-bulk-btn--copied:hover {
  background: #dcfce7;
  border-color: #86efac;
  color: #15803d;
}


.card-body {
  overflow: hidden;
  transition:
    max-height 0.25s ease,
    opacity 0.2s ease;
  max-height: 4000px;
  opacity: 1;
}

.card-body.collapsed {
  max-height: 0;
  opacity: 0;
}

.card-body-inner {
  padding: 0 0 var(--sp-3) var(--sp-3);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
}

/* Full-width items span all grid columns */
.grid-full-span {
  grid-column: 1 / -1;
}

/* ── 3-column grid on wide screens (1600px+) ──────────────────────────── */
@media (min-width: 1600px) {
  .info-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.info-cell {
  display: flex;
  flex-direction: column;
  padding: var(--sp-3) var(--sp-4);
  min-width: 0;
}

.desc-cell {
  display: flex;
  flex-direction: column;
  border-top: none;
  padding: var(--sp-3) var(--sp-4) var(--sp-4);
  min-width: 0;
}

.desc-cell .val {
  line-height: var(--crm-lh-relaxed);
  font-size: var(--crm-text-md);
}

.lbl {
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-semi);
  color: var(--crm-text-label);
  letter-spacing: normal;
  margin-bottom: 0.25rem;
  line-height: 1.45;
}

.val {
  font-size: var(--crm-text-md);
  font-weight: var(--crm-fw-medium);
  color: var(--crm-text-primary);
  line-height: 1.45;
  max-width: 100%;
  word-break: break-word;
  overflow-wrap: break-word;
}

/* ── Inline dependent fields (revealed below their parent during edit) ──── */
.dependent-block {
  margin-top: var(--sp-2);
  padding-left: 12px;
  border-left: 2px solid var(--crm-accent-light, #e0e7ff);
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.dependent-row {
  display: flex;
  flex-direction: column;
}

.dependent-required {
  color: #ef4444;
}

.dependent-actions {
  display: flex;
  gap: 8px;
  margin-top: 2px;
}

.dependent-cancel,
.dependent-save {
  padding: 4px 12px;
  border-radius: var(--crm-radius-sm);
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-semi);
  cursor: pointer;
}

.dependent-cancel {
  background: none;
  border: 1px solid var(--crm-border);
  color: var(--crm-text-secondary);
}

.dependent-save {
  background: var(--crm-accent);
  border: none;
  color: #fff;
}

.dependent-save:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ── Responsive: single column on small screens ───────────────────────── */
@media (max-width: 600px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
