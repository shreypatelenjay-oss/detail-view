<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  tags: { type: Array, default: () => [] },
})

const emit = defineEmits(['update'])

const MAX_VISIBLE = 3

const newTag = ref('')
const isAdding = ref(false)
const inputEl = ref(null)
const showOverflow = ref(false)

const visibleTags = computed(() => props.tags.slice(0, MAX_VISIBLE))
const overflowTags = computed(() => props.tags.slice(MAX_VISIBLE))

function toggleOverflow() {
  showOverflow.value = !showOverflow.value
}

function closeOverflow() {
  showOverflow.value = false
}

function onDocClick(e) {
  if (!e.target.closest('.tag-overflow')) {
    closeOverflow()
  }
}

function watchOverflow(open) {
  if (open) {
    document.addEventListener('click', onDocClick, true)
  } else {
    document.removeEventListener('click', onDocClick, true)
  }
}

watch(showOverflow, watchOverflow)

onBeforeUnmount(() => watchOverflow(false))

function removeTag(tag) {
  const next = props.tags.filter((t) => t !== tag)
  emit('update', next)
  if (next.length <= MAX_VISIBLE) {
    closeOverflow()
  }
}

function openInput() {
  isAdding.value = true
  nextTick(() => {
    inputEl.value?.focus()
  })
}

function addTag() {
  const val = newTag.value.trim().toUpperCase()
  if (val && !props.tags.includes(val)) {
    emit('update', [...props.tags, val])
  }
  newTag.value = ''
  // keep the field open so the user can add several tags in a row
  nextTick(() => inputEl.value?.focus())
}

function onInputKeydown(e) {
  if (e.key === 'Enter') {
    e.preventDefault()
    addTag()
  }
  if (e.key === 'Escape') {
    newTag.value = ''
    e.target.blur()
  }
}

function onBlur() {
  setTimeout(() => {
    isAdding.value = false
    newTag.value = ''
  }, 180)
}

function closeInput() {
  isAdding.value = false
  newTag.value = ''
}
</script>

<template>
  <div class="tag-row-wrap">
    <!-- Tags section: input (when adding) + all existing tags -->
    <div v-if="isAdding || tags.length" class="tag-scroll-area">
      <div class="tag-row">
        <!-- Inline input shown after clicking Add Tag -->
        <div v-if="isAdding" class="tag-input-container">
          <input
            ref="inputEl"
            v-model="newTag"
            type="text"
            placeholder="Type tag..."
            class="tag-inline-input"
            @blur="onBlur"
            @keydown="onInputKeydown"
          />
          <button
            class="tag-icon-btn tag-icon-btn--add"
            type="button"
            title="Add tag"
            :disabled="!newTag.trim()"
            @mousedown.prevent="addTag"
          >
            <i class="pi pi-check" />
          </button>
          <button
            class="tag-icon-btn tag-icon-btn--close"
            type="button"
            title="Cancel"
            @mousedown.prevent="closeInput"
          >
            <i class="pi pi-times" />
          </button>
        </div>

        <!-- First few tags shown inline -->
        <span v-for="tag in visibleTags" :key="tag" class="tag-chip">
          {{ tag }}
          <button
            v-if="isAdding"
            class="tag-chip-remove"
            type="button"
            @mousedown.prevent="removeTag(tag)"
          >
            ×
          </button>
        </span>

        <!-- Overflow: +N button opens a popup with the remaining tags -->
        <button
          v-if="overflowTags.length"
          class="tag-more-btn tag-overflow"
          type="button"
          :title="`${overflowTags.length} more tag${overflowTags.length > 1 ? 's' : ''}`"
          @click.stop="toggleOverflow"
        >
          +{{ overflowTags.length }}
        </button>
      </div>

      <!-- Popup anchored to the full row so it stays inside the panel width -->
      <div v-if="showOverflow" class="tag-popup tag-overflow">
        <div class="tag-popup-header">
          <span>All tags</span>
          <button class="tag-popup-close" type="button" @click.stop="closeOverflow">
            <i class="pi pi-times" />
          </button>
        </div>
        <div class="tag-popup-body">
          <span v-for="tag in overflowTags" :key="tag" class="tag-chip">
            {{ tag }}
            <button
              v-if="isAdding || showOverflow"
              class="tag-chip-remove"
              type="button"
              @mousedown.prevent="removeTag(tag)"
            >
              ×
            </button>
          </span>
        </div>
      </div>
    </div>

    <!-- + Add Tag trigger — shown below all tags -->
    <button class="tag-add-trigger" type="button" @click="openInput">
      <i class="pi pi-plus" />
      Add Tag
    </button>
  </div>
</template>

<style scoped>
.tag-row-wrap {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.tag-add-trigger {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 10px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--crm-text-label, #64748b);
  background: transparent;
  border: 1.5px dashed #cbd5e1;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}

.tag-add-trigger:hover {
  border-color: var(--crm-accent);
  color: var(--crm-accent);
  background: #eef2ff;
}

.tag-add-trigger .pi {
  font-size: 9px;
}

.tag-input-container {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.tag-inline-input {
  height: 24px;
  width: 90px;
  padding: 0 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  border: 1.5px dashed #cbd5e1;
  border-radius: 999px;
  background: transparent;
  color: var(--crm-text-label);
  transition: all 0.15s ease-in-out;
}

.tag-inline-input:focus {
  width: 120px;
  border-style: solid;
  border-color: var(--crm-accent);
  background: #eef2ff;
  color: var(--crm-accent);
  outline: none;
}

.tag-inline-input::placeholder {
  color: #94a3b8;
  font-weight: 600;
}

.tag-icon-btn {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 10px;
  padding: 0;
  transition: all 0.15s ease-in-out;
}

.tag-icon-btn--add {
  background: var(--crm-accent);
  color: #fff;
}

.tag-icon-btn--add:hover:not(:disabled) {
  background: #1e40af;
}

.tag-icon-btn--add:disabled {
  background: #e2e8f0;
  color: #94a3b8;
  cursor: not-allowed;
}

.tag-icon-btn--close {
  background: rgba(100, 116, 139, 0.12);
  color: #64748b;
}

.tag-icon-btn--close:hover {
  background: #fee2e2;
  color: #dc2626;
}

.tag-scroll-area {
  width: 100%;
  position: relative;
}

.tag-row {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  align-items: center;
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: #eef2ff;
  color: #0f172a;
  border-radius: 999px;
}

.tag-chip-remove {
  width: 16px;
  height: 16px;
  border: none;
  border-radius: 50%;
  background: rgba(58, 80, 153, 0.12);
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
  transition:
    background 0.15s,
    color 0.15s;
}

.tag-chip-remove:hover {
  background: #fee2e2;
  color: #dc2626;
}

/* Overflow "+N" button and popup */
.tag-more-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  min-width: 28px;
  padding: 0 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #0f172a;
  background: #e2e8f0;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}

.tag-more-btn:hover {
  background: #cbd5e1;
  color: var(--crm-accent);
}

.tag-popup {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 20;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
  padding: 8px;
}

.tag-popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 2px 6px;
  margin-bottom: 6px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #64748b;
}

.tag-popup-close {
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 50%;
  background: rgba(100, 116, 139, 0.12);
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  cursor: pointer;
  padding: 0;
  transition: all 0.15s ease-in-out;
}

.tag-popup-close:hover {
  background: #fee2e2;
  color: #dc2626;
}

.tag-popup-body {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  max-height: 180px;
  overflow-y: auto;
}
</style>
