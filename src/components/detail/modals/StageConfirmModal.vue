<script setup>
import { ref } from 'vue'
import { useFocusTrap } from '../../../composables/useFocusTrap.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  stage: { type: Object, default: null },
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
        aria-labelledby="stage-confirm-title"
        @click.self="$emit('cancel')"
        @keydown="handleKeydown"
      >
        <div ref="cardRef" class="modal-card">
          <div class="modal-icon">
            <i class="pi pi-arrow-right-arrow-left" />
          </div>
          <h2 id="stage-confirm-title" class="modal-title">Move to {{ stage?.label }}?</h2>
          <p class="modal-desc">
            This will update the stage for this record. This action can be changed later.
          </p>
          <div class="modal-actions">
            <button class="btn-cancel" @click="$emit('cancel')">Cancel</button>
            <button class="btn-confirm" @click="$emit('confirm')">Confirm</button>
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
  background: var(--crm-accent-light);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--crm-accent);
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
  background: var(--crm-accent);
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
