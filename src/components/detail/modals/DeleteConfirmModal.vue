<script setup>
import { ref } from 'vue'
import { useFocusTrap } from '../../../composables/useFocusTrap.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  moduleLabel: { type: String, default: 'Record' },
})

const emit = defineEmits(['confirm', 'cancel'])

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
        aria-labelledby="delete-confirm-title"
        @click.self="$emit('cancel')"
        @keydown="handleKeydown"
      >
        <div ref="cardRef" class="modal-card">
          <div class="modal-icon danger">
            <i class="pi pi-trash" />
          </div>
          <h2 id="delete-confirm-title" class="modal-title">Delete {{ moduleLabel }}?</h2>
          <p class="modal-desc">
            This action cannot be undone. All data associated with this record will be permanently
            removed.
          </p>
          <div class="modal-actions">
            <button class="btn-cancel" @click="$emit('cancel')">Cancel</button>
            <button class="btn-delete" @click="$emit('confirm')">Delete</button>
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
  max-width: 360px;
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
  background: var(--crm-danger-light);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--crm-danger);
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
.btn-delete {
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

.btn-delete {
  background: var(--crm-danger);
  border: none;
  color: white;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
