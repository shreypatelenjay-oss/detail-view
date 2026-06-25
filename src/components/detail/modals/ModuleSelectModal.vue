<script setup>
import { ref, computed } from 'vue'
import { useFocusTrap } from '../../../composables/useFocusTrap.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  data: { type: Object, default: null },
})

const emit = defineEmits(['close'])

const title = computed(() => `Select ${props.data?.label ?? props.data?.module ?? 'Record'}`)

const cardRef = ref(null)
const { handleKeydown } = useFocusTrap(
  cardRef,
  () => props.open,
  () => emit('close')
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
        aria-labelledby="module-select-title"
        @click.self="$emit('close')"
        @keydown="handleKeydown"
      >
        <div ref="cardRef" class="modal-card">
          <div class="modal-header">
            <h2 id="module-select-title" class="modal-title">{{ title }}</h2>
            <button class="modal-close" type="button" aria-label="Close" @click="$emit('close')">
              <i class="pi pi-times" />
            </button>
          </div>
          <div class="modal-body">
            <i class="pi pi-search" />
            <p>Search and select {{ data?.label ?? data?.module }} records here.</p>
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
  width: 100%;
  max-width: 480px;
  box-shadow: var(--crm-shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--crm-border);
}

.modal-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--crm-text-primary);
}

.modal-close {
  width: 30px;
  height: 30px;
  border: none;
  background: none;
  border-radius: var(--crm-radius-sm);
  color: var(--crm-text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close:hover {
  background: var(--crm-bg);
  color: var(--crm-text-primary);
}

.modal-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px 0;
  color: var(--crm-text-muted);
}

.modal-body .pi-search {
  font-size: 32px;
}

.modal-body p {
  font-size: 13px;
  margin: 0;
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
