<script setup>
import { ref } from 'vue'
import { useFocusTrap } from '../../../composables/useFocusTrap.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  size: { type: String, default: 'default' }, // 'default' | 'medium' | 'large'
})

const emit = defineEmits(['close'])

const panelRef = ref(null)
const { handleKeydown } = useFocusTrap(
  panelRef,
  () => props.open,
  () => emit('close')
)
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div
        v-if="open"
        class="drawer-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Drawer'"
        @keydown="handleKeydown"
      >
        <div class="drawer-backdrop" @click="$emit('close')" />
        <div ref="panelRef" class="drawer-panel" :class="`drawer-${size}`">
          <div class="drawer-header">
            <h2 class="drawer-title">{{ title }}</h2>
            <div class="drawer-header-actions">
              <slot name="header-actions" />
              <button
                class="drawer-close"
                :aria-label="`Close ${title || 'drawer'}`"
                @click="$emit('close')"
              >
                <i class="pi pi-times" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div class="drawer-body">
            <slot />
          </div>
          <div v-if="$slots.footer" class="drawer-footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-overlay {
  position: fixed;
  top: calc(var(--crm-header-height));
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 100;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
}

.drawer-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(0.5px);
  pointer-events: auto;
}

.drawer-panel {
  position: relative;
  z-index: 1;
  background: #fff;
  display: flex;
  flex-direction: column;
  box-shadow: -8px 0 30px rgba(0, 0, 0, 0.12);
  animation: slideIn 0.25s ease-out;
  width: min(500px, 95vw);
  max-height: 100vh;
  pointer-events: auto;
  margin-left: auto;
}

.drawer-default {
  width: min(500px, 95vw);
}

.drawer-medium {
  width: min(560px, 85vw);
}

.drawer-large {
  width: calc(100vw - var(--crm-sidebar-width, 56px) - var(--crm-left-panel-width, 300px));
  max-width: calc(100vw - var(--crm-sidebar-width, 56px) - var(--crm-left-panel-width, 300px));
  min-width: 450px;
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.drawer-title {
  margin: 0;
  font-size: clamp(14px, 2.5vw, 18px);
  font-weight: 700;
  color: #1e293b;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.drawer-close {
  width: 32px;
  height: 32px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.15s;
  flex-shrink: 0;
  font-family: inherit;
}

.drawer-close:hover {
  background: #e2e8f0;
  color: #334155;
}

.drawer-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.drawer-body > :not(:last-child) {
  flex-shrink: 0;
}

.drawer-footer {
  padding: 14px 20px;
  border-top: 1px solid #e5e7eb;
  flex-shrink: 0;
}

/* Transition */
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.25s ease-out;
}

.drawer-enter-active .drawer-panel,
.drawer-leave-active .drawer-panel {
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .drawer-panel,
.drawer-leave-to .drawer-panel {
  transform: translateX(100%);
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}
</style>
