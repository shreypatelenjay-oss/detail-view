<script setup>
import { ref, reactive, computed, watch } from 'vue'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import { useFocusTrap } from '../../../composables/useFocusTrap.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  stage: { type: Object, default: null },
  fieldDefs: { type: Object, default: () => ({}) },
  stageFields: { type: Array, default: () => [] },
  record: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['confirm', 'cancel'])

const cardRef = ref(null)
const { handleKeydown } = useFocusTrap(cardRef, () => props.open, () => emit('cancel'))

const drafts = reactive({})

// Expand stageFields by recursively adding dependent fields whose conditions are met
const visibleFields = computed(() => {
  const result = [...(props.stageFields ?? [])]
  let changed = true
  while (changed) {
    changed = false
    for (const [key, def] of Object.entries(props.fieldDefs ?? {})) {
      if (result.includes(key)) continue
      if (!def.dependsOn) continue
      const { field, value, values } = def.dependsOn
      if (!result.includes(field)) continue
      const parentVal = drafts[field]
      const matches = Array.isArray(values) ? values.includes(parentVal) : parentVal === value
      if (matches) {
        result.push(key)
        changed = true
      }
    }
  }
  return result
})

// Clear drafts for fields that become hidden so no stale values leak
watch(visibleFields, (visible, prev) => {
  if (!prev) return
  const baseFields = new Set(props.stageFields ?? [])
  for (const key of prev) {
    if (!visible.includes(key) && !baseFields.has(key)) {
      drafts[key] = null
    }
  }
})

const hasFields = computed(() => (props.stageFields ?? []).length > 0)

const canSave = computed(() =>
  visibleFields.value.every(key => {
    if (!props.fieldDefs[key]?.required) return true
    const val = drafts[key]
    return val !== null && val !== undefined && val !== ''
  })
)

watch(
  () => props.open,
  (open) => {
    if (!open) return
    for (const key of Object.keys(drafts)) delete drafts[key]
    // Pre-initialise all fieldDef keys so dependent-field reactivity works
    for (const key of Object.keys(props.fieldDefs ?? {})) {
      drafts[key] = null
    }
  },
  { immediate: true }
)

function isDependent(key) {
  return !!(props.fieldDefs[key]?.dependsOn)
}

function save() {
  if (!canSave.value) return
  const changes = {}
  for (const key of visibleFields.value) changes[key] = drafts[key]
  emit('confirm', { stageKey: props.stage?.key, changes })
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stage-fields-title"
        @click.self="$emit('cancel')"
        @keydown="handleKeydown"
      >
        <div
          ref="cardRef"
          class="modal-card"
          :class="{ 'modal-card--wide': hasFields }"
        >
          <!-- Header -->
          <div class="modal-header">
            <div class="modal-icon">
              <i class="pi pi-arrow-right-arrow-left" />
            </div>
            <div class="modal-header-text">
              <h2 id="stage-fields-title" class="modal-title">Move to {{ stage?.label }}</h2>
              <p class="modal-desc">
                <template v-if="hasFields">
                  Fill in the details below to advance this record.
                </template>
                <template v-else>
                  This will update the stage for this record. This action can be changed later.
                </template>
              </p>
            </div>
            <button class="modal-close" :aria-label="`Close`" @click="$emit('cancel')">
              <i class="pi pi-times" aria-hidden="true" />
            </button>
          </div>

          <!-- Field Form -->
          <div v-if="hasFields" class="modal-fields">
            <div
              v-for="key in visibleFields"
              :key="key"
              class="field-row"
              :class="{ 'field-row--dependent': isDependent(key) }"
            >
              <label :for="`sf-${key}`" class="field-label">
                {{ fieldDefs[key]?.label ?? key }}
                <span v-if="fieldDefs[key]?.required" class="field-required" aria-label="required">*</span>
                <span v-else class="field-optional">Optional</span>
              </label>

              <Select
                v-if="fieldDefs[key]?.type === 'select'"
                :id="`sf-${key}`"
                v-model="drafts[key]"
                :options="fieldDefs[key]?.options ?? []"
                :placeholder="`Select ${fieldDefs[key]?.label ?? key}`"
                filter
                filter-placeholder="Search…"
                class="field-control"
              />

              <Textarea
                v-else-if="fieldDefs[key]?.type === 'textarea'"
                :id="`sf-${key}`"
                v-model="drafts[key]"
                rows="3"
                :placeholder="`Enter ${fieldDefs[key]?.label ?? key}`"
                class="field-control field-control--textarea"
              />

              <InputText
                v-else
                :id="`sf-${key}`"
                v-model="drafts[key]"
                :placeholder="`Enter ${fieldDefs[key]?.label ?? key}`"
                class="field-control"
              />
            </div>
          </div>

          <!-- Actions -->
          <div class="modal-actions">
            <button class="btn-cancel" @click="$emit('cancel')">Cancel</button>
            <button
              class="btn-confirm"
              :disabled="!canSave"
              :title="!canSave ? 'Fill in all required fields to continue' : undefined"
              @click="save"
            >
              <span>{{ hasFields ? 'Save & Move' : 'Confirm' }}</span>
              <i class="pi pi-arrow-right" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-card {
  background: var(--crm-surface);
  border-radius: var(--crm-radius-lg);
  padding: 24px;
  width: 100%;
  max-width: 380px;
  box-shadow: var(--crm-shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: 90vh;
  overflow: hidden;
}

.modal-card--wide {
  max-width: 480px;
}

/* Header */
.modal-header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.modal-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: var(--crm-radius-full);
  background: var(--crm-accent-light);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--crm-accent);
  font-size: 16px;
  margin-top: 2px;
}

.modal-header-text {
  flex: 1;
  min-width: 0;
}

.modal-close {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  background: var(--crm-surface);
  color: var(--crm-text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 11px;
  transition: background 0.15s, color 0.15s;
  align-self: flex-start;
}

.modal-close:hover {
  background: #f1f5f9;
  color: var(--crm-text-primary);
}

.modal-title {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: var(--crm-text-primary);
  line-height: 1.3;
}

.modal-desc {
  margin: 0;
  font-size: 13px;
  color: var(--crm-text-secondary);
  line-height: 1.5;
}

/* Fields */
.modal-fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  max-height: calc(90vh - 200px);
  padding-right: 2px;
}

.modal-fields::-webkit-scrollbar {
  width: 4px;
}
.modal-fields::-webkit-scrollbar-track {
  background: transparent;
}
.modal-fields::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.field-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

/* Dependent fields get a subtle left border + indent to signal nesting */
.field-row--dependent {
  padding-left: 12px;
  border-left: 2px solid var(--crm-accent-light, #e0e7ff);
  margin-left: 2px;
}

.field-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--crm-text-secondary);
  letter-spacing: 0.2px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.field-required {
  color: #ef4444;
  font-size: 13px;
  line-height: 1;
}

.field-optional {
  font-size: 10px;
  font-weight: 500;
  color: var(--crm-text-secondary);
  background: var(--crm-border, #e2e8f0);
  border-radius: 4px;
  padding: 1px 5px;
  letter-spacing: 0.3px;
  opacity: 0.75;
}

.field-control {
  width: 100%;
  font-size: 13px;
}

.field-control--textarea {
  resize: vertical;
  min-height: 80px;
}

:deep(.field-control.p-inputtext),
:deep(.field-control.p-select),
:deep(.field-control.p-textarea) {
  width: 100% !important;
  font-size: 13px !important;
  border-radius: var(--crm-radius-sm) !important;
}

:deep(.field-control.p-select .p-select-label) {
  font-size: 13px !important;
}

/* Actions */
.modal-actions {
  display: flex;
  gap: 10px;
  padding-top: 4px;
  border-top: 1px solid var(--crm-border);
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  padding: 9px 14px;
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-cancel {
  background: none;
  border: 1px solid var(--crm-border);
  color: var(--crm-text-secondary);
  transition: background 0.15s;
}

.btn-cancel:hover {
  background: #f8fafc;
}

.btn-confirm {
  background: var(--crm-accent);
  border: none;
  color: white;
  transition: background 0.15s, opacity 0.15s;
}

.btn-confirm:hover:not(:disabled) {
  background: var(--crm-accent-hover);
}

.btn-confirm:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-confirm .pi {
  font-size: 11px;
}

/* Transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-card,
.modal-leave-active .modal-card {
  transition: transform 0.2s;
}
.modal-enter-from .modal-card,
.modal-leave-to .modal-card {
  transform: scale(0.96) translateY(6px);
}
</style>

<style>
/* PrimeVue overlays (Select dropdown) teleport to body — push them above the modal backdrop */
.p-select-overlay {
  z-index: 1200 !important;
}
</style>
