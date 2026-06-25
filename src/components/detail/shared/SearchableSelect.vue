<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'

const props = defineProps({
  modelValue: { default: null },
  options: { type: Array, required: true },
  placeholder: { type: String, default: 'Select…' },
  hasError: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue'])

const open = ref(false)
const searchQuery = ref('')
const searchRef = ref(null)
const triggerRef = ref(null)
const panelRef = ref(null)
const panelStyle = ref({})

const filteredOptions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return props.options
  return props.options.filter((opt) => String(opt).toLowerCase().includes(q))
})

async function toggle() {
  open.value = !open.value
  if (open.value) {
    searchQuery.value = ''
    const rect = triggerRef.value.getBoundingClientRect()
    const panelWidth = Math.max(rect.width, 180)
    const panelMaxHeight = 240
    const margin = 6
    const spaceBelow = window.innerHeight - rect.bottom

    const top =
      spaceBelow >= panelMaxHeight + margin
        ? rect.bottom + margin
        : Math.max(margin, rect.top - panelMaxHeight - margin)

    panelStyle.value = {
      top: `${top}px`,
      left: `${rect.left}px`,
      width: `${panelWidth}px`,
    }

    await nextTick()
    searchRef.value?.focus()
  }
}

function select(opt) {
  emit('update:modelValue', opt)
  open.value = false
}

function onMouseDown(e) {
  if (!open.value) return
  const inTrigger = triggerRef.value?.contains(e.target)
  const inPanel = panelRef.value?.contains(e.target)
  if (!inTrigger && !inPanel) {
    open.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', onMouseDown))
onUnmounted(() => document.removeEventListener('mousedown', onMouseDown))
</script>

<template>
  <div class="ss-root">
    <button
      ref="triggerRef"
      type="button"
      class="ss-trigger"
      :class="{ 'ss-trigger--open': open, 'ss-trigger--error': hasError, 'ss-trigger--placeholder': !modelValue }"
      @click="toggle"
    >
      <span class="ss-label">{{ modelValue ?? placeholder }}</span>
      <i class="pi pi-chevron-down ss-chevron" :class="{ 'ss-chevron--up': open }" />
    </button>

    <Teleport to="body">
      <div v-if="open" ref="panelRef" class="ss-panel" :style="panelStyle">
        <div class="ss-search-wrap">
          <i class="pi pi-search ss-search-icon" />
          <input
            ref="searchRef"
            v-model="searchQuery"
            class="ss-search-input"
            placeholder="Search…"
            autocomplete="off"
          />
          <button v-if="searchQuery" class="ss-search-clear" type="button" @click="searchQuery = ''">
            <i class="pi pi-times" />
          </button>
        </div>
        <ul class="ss-list">
          <li
            v-for="opt in filteredOptions"
            :key="opt"
            class="ss-item"
            :class="{ 'ss-item--active': modelValue === opt }"
            @mousedown.prevent
            @click="select(opt)"
          >
            <span class="ss-item-label">{{ opt }}</span>
            <i v-if="modelValue === opt" class="pi pi-check ss-item-check" />
          </li>
          <li v-if="!filteredOptions.length" class="ss-empty">No matches found</li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.ss-root {
  position: relative;
  width: 100%;
}

.ss-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0 10px;
  height: 36px;
  border: 1px solid var(--crm-border, #d1d5db);
  border-radius: var(--crm-radius-sm, 6px);
  background: var(--crm-bg, #fff);
  color: var(--crm-text-primary, #111827);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s, box-shadow 0.15s;
  gap: 8px;
}

.ss-trigger:hover {
  border-color: var(--crm-accent, #6366f1);
}

.ss-trigger--open {
  border-color: var(--crm-accent, #6366f1);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
}

.ss-trigger--error {
  border-color: #dc2626;
}

.ss-trigger--placeholder .ss-label {
  color: #9ca3af;
}

.ss-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ss-chevron {
  font-size: 11px;
  color: #9ca3af;
  flex-shrink: 0;
  transition: transform 0.18s;
}

.ss-chevron--up {
  transform: rotate(180deg);
}
</style>

<style>
/* Panel is teleported to body — global styles */
.ss-panel {
  position: fixed;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow:
    0 16px 40px rgba(15, 23, 42, 0.14),
    0 4px 12px rgba(15, 23, 42, 0.07);
  z-index: 9999;
  overflow: hidden;
  animation: ss-fade-in 0.13s ease-out;
}

@keyframes ss-fade-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ss-search-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid #f1f5f9;
  background: #f8fafc;
}

.ss-search-icon {
  font-size: 11px;
  color: #94a3b8;
  flex-shrink: 0;
}

.ss-search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  font-family: inherit;
  color: #1e293b;
}

.ss-search-input::placeholder {
  color: #94a3b8;
}

.ss-search-clear {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: none;
  background: #e2e8f0;
  border-radius: 50%;
  color: #64748b;
  font-size: 9px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.12s;
}

.ss-search-clear:hover {
  background: #cbd5e1;
}

.ss-list {
  list-style: none;
  margin: 0;
  padding: 4px;
  max-height: 200px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #e2e8f0 transparent;
}

.ss-list::-webkit-scrollbar {
  width: 4px;
}

.ss-list::-webkit-scrollbar-track {
  background: transparent;
}

.ss-list::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 4px;
}

.ss-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 10px;
  border-radius: 6px;
  font-size: 13px;
  font-family: inherit;
  color: #334155;
  cursor: pointer;
  transition: background 0.1s;
  gap: 8px;
}

.ss-item:hover {
  background: #f1f5f9;
}

.ss-item--active {
  background: #eef2ff;
  color: #4338ca;
  font-weight: 600;
}

.ss-item--active:hover {
  background: #e0e7ff;
}

.ss-item-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ss-item-check {
  font-size: 11px;
  color: #4338ca;
  flex-shrink: 0;
}

.ss-empty {
  padding: 12px 10px;
  font-size: 13px;
  color: #94a3b8;
  text-align: center;
  font-family: inherit;
}
</style>
