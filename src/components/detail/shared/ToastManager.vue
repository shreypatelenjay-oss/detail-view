<script setup>
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'

const toast = useToast()

// Toasts added to the 'undo' group carry an `undo` callback in their custom
// content. Clicking Undo invokes it and dismisses the toast.
function runUndo(message) {
  if (typeof message?.undo === 'function') message.undo()
  toast.remove(message)
}
</script>

<template>
  <Toast position="top-right" />
  <Toast position="top-right" group="undo">
    <template #message="{ message }">
      <div class="undo-toast">
        <div class="undo-toast-text">
          <span class="undo-toast-summary">{{ message.summary }}</span>
          <span v-if="message.detail" class="undo-toast-detail">{{ message.detail }}</span>
        </div>
        <button class="undo-toast-btn" @click="runUndo(message)">Undo</button>
      </div>
    </template>
  </Toast>
</template>

<style scoped>
.undo-toast {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.undo-toast-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}
.undo-toast-summary {
  font-weight: 600;
  font-size: 13px;
}
.undo-toast-detail {
  font-size: 12px;
  opacity: 0.85;
}
.undo-toast-btn {
  flex-shrink: 0;
  padding: 5px 12px;
  border: 1px solid currentColor;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.undo-toast-btn:hover {
  background: rgba(0, 0, 0, 0.06);
}
</style>
