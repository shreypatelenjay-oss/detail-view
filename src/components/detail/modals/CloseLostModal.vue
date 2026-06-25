<script setup>
import { ref, watch, computed } from 'vue'
import { useFocusTrap } from '../../../composables/useFocusTrap.js'
import SearchableSelect from '../shared/SearchableSelect.vue'

const DEFAULT_LOST_REASONS = [
  'Price too high',
  'Went with a competitor',
  'No budget',
  'No decision made',
  'Lost contact',
  'Product not a fit',
  'Timing not right',
  'Project cancelled',
  'Other',
]

const props = defineProps({
  open: { type: Boolean, default: false },
  moduleLabel: { type: String, default: 'record' },
  syncsStatus: { type: Boolean, default: false },
  lostReasons: { type: Array, default: null },
})

const emit = defineEmits(['confirm', 'cancel'])

const reasonOptions = computed(() => props.lostReasons ?? DEFAULT_LOST_REASONS)

const reason = ref(null)
const touched = ref(false)

watch(
  () => props.open,
  (val) => {
    if (val) {
      reason.value = null
      touched.value = false
    }
  }
)

function handleConfirm() {
  touched.value = true
  if (!reason.value) return
  emit('confirm', reason.value)
}

const cardRef = ref(null)
const { handleKeydown } = useFocusTrap(
  cardRef,
  () => props.open,
  () => emit('cancel')
)
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="close-lost-title"
        @click.self="$emit('cancel')"
        @keydown="handleKeydown"
      >
        <div ref="cardRef" class="modal-card">
          <div class="modal-icon">
            <i class="pi pi-times-circle" />
          </div>
          <h2 id="close-lost-title" class="modal-title">Mark as Closed Lost?</h2>
          <p class="modal-desc">
            This {{ moduleLabel.toLowerCase() }} will be marked as Closed Lost. The stage bar will
            be disabled<span v-if="syncsStatus"> and the status updated</span>. You can still view
            and navigate the record.
          </p>

          <div class="reason-field">
            <label class="reason-label" for="lost-reason-select"
              >Lost Reason <span class="required">*</span></label
            >
            <SearchableSelect
              v-model="reason"
              :options="reasonOptions"
              placeholder="Select a reason…"
              :has-error="touched && !reason"
              class="reason-searchable-select"
            />
            <span v-if="touched && !reason" class="reason-error" role="alert"
              >Please select a reason before marking as lost.</span
            >
          </div>

          <div class="modal-actions">
            <button class="btn-cancel" @click="$emit('cancel')">Cancel</button>
            <button class="btn-confirm" @click="handleConfirm">Mark Closed Lost</button>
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
  padding: 28px 24px;
  width: 100%;
  max-width: 380px;
  text-align: center;
  box-shadow: var(--crm-shadow-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.modal-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--crm-radius-full);
  background: #fff7ed;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ea580c;
  font-size: 20px;
}

.modal-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--crm-text-primary);
}

.modal-desc {
  margin: 0;
  font-size: 13px;
  color: var(--crm-text-secondary);
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
  width: 100%;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  padding: 9px;
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.btn-cancel {
  background: none;
  border: 1px solid var(--crm-border);
  color: var(--crm-text-secondary);
}

.btn-confirm {
  background: #ea580c;
  border: none;
  color: #fff;
}

.btn-confirm:hover {
  background: #c2410c;
}

.reason-field {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: left;
  margin-top: 4px;
}

.reason-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--crm-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.required {
  color: #ea580c;
  margin-left: 2px;
}

.reason-searchable-select :deep(.ss-trigger) {
  border-color: var(--crm-border);
  height: 38px;
}

.reason-searchable-select :deep(.ss-trigger--open) {
  border-color: #ea580c;
  box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.12);
}

.reason-searchable-select :deep(.ss-trigger--error) {
  border-color: #dc2626;
}

.reason-error {
  font-size: 12px;
  color: #dc2626;
}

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
