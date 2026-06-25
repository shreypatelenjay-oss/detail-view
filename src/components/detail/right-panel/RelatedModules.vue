<script setup>
import { ref, computed } from 'vue'
import { appModules } from '../../../config/appModules.js'
import { getPreviewFields, COLUMN_LABELS, prettifyFieldKey } from '../../../config/listColumns.js'

const props = defineProps({
  modules: { type: Array, default: () => [] },
  counts: { type: Object, default: () => ({}) },
  previews: { type: Object, default: () => ({}) },
  hasHistory: { type: Boolean, default: false },
})

defineEmits(['open-drawer', 'open-modal', 'open-history'])

const searchQuery = ref('')

const moduleItems = computed(() =>
  props.modules.map((entry) => {
    // Entries may be a bare module key (string) or a descriptor object
    // ({ key, createOnly, ... }). Normalize to a single shape.
    const key = typeof entry === 'string' ? entry : entry?.key
    const createOnly = typeof entry === 'object' && !!entry?.createOnly
    const meta = appModules[key]
    const preview = props.previews[key] ?? null
    const fields = preview
      ? getPreviewFields(key, preview).map((field) => ({
          key: field,
          label: COLUMN_LABELS[field] ?? prettifyFieldKey(field),
          value: formatValue(preview[field]),
        }))
      : []
    return {
      key,
      label: meta?.pluralLabel ?? key,
      count: props.counts[key] ?? 0,
      createOnly,
      preview,
      fields,
    }
  })
)

function formatValue(value) {
  if (value == null || value === '') return '—'
  if (Array.isArray(value)) return value.join(', ')
  return String(value)
}

const filteredModules = computed(() => {
  if (!searchQuery.value) return moduleItems.value
  return moduleItems.value.filter((moduleItem) =>
    moduleItem.label.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})
</script>

<template>
  <div class="rp-scroll">
    <div class="related-modules-box">
      <div class="related-modules-title">Related Modules</div>

      <!-- Search -->
      <div class="mod-search">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="6" cy="6" r="4.5" stroke="currentColor" stroke-width="1.5" />
          <path
            d="M9.5 9.5L13 13"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search modules…"
          class="mod-search-input"
        />
      </div>

      <!-- Module list -->
      <div class="module-list">
        <!-- History entry — shown before other modules when available -->
        <div
          v-if="hasHistory && (!searchQuery || 'history'.includes(searchQuery.toLowerCase()))"
          class="mod-card mod-card--row"
          tabindex="0"
          role="button"
          @click="$emit('open-history')"
          @keydown.enter="$emit('open-history')"
        >
          <div class="mod-head">
            <span class="mod-name">History</span>
          </div>
        </div>

        <template v-if="filteredModules.length">
          <div v-for="mod in filteredModules" :key="mod.key" class="mod-card">
            <!-- Header: name + compact actions -->
            <div class="mod-head">
              <span class="mod-name">{{ mod.label }}</span>
              <div class="mod-actions">
                <button
                  class="mod-action create"
                  type="button"
                  :title="`Create ${mod.label} record`"
                  @click.stop="
                    $emit('open-drawer', 'moduleCreate', { module: mod.key, label: mod.label })
                  "
                >
                  <i class="pi pi-plus" />
                </button>
                <button
                  v-if="!mod.createOnly"
                  class="mod-action select"
                  type="button"
                  :title="`Select ${mod.label} record`"
                  @click.stop="
                    $emit('open-modal', 'moduleSelect', { module: mod.key, label: mod.label })
                  "
                >
                  <i class="pi pi-search" />
                </button>
              </div>
            </div>

            <!-- Body: one preview record (labeled fields) or empty hint -->
            <div class="mod-body">
              <dl v-if="mod.fields.length" class="mod-fields">
                <div v-for="f in mod.fields" :key="f.key" class="mod-field">
                  <dt class="mod-field-label">{{ f.label }}</dt>
                  <dd class="mod-field-value" :title="f.value">{{ f.value }}</dd>
                </div>
              </dl>
              <div v-else class="mod-empty-hint">No records yet</div>
            </div>

            <!-- Footer: View all on its own row -->
            <button
              v-if="mod.count > 0"
              class="mod-viewall"
              type="button"
              @click="
                $emit('open-drawer', 'moduleSelect', {
                  module: mod.key,
                  label: mod.label,
                  createOnly: mod.createOnly,
                })
              "
            >
              <span>View all {{ mod.count }}</span>
              <i class="pi pi-arrow-right" />
            </button>
          </div>
        </template>
        <div v-else class="mod-empty">No modules found</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rp-scroll {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 10px;
  background: var(--crm-surface);
}

.related-modules-box {
  background: var(--crm-surface);
  border: 1px solid var(--crm-border);
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex: 1;
  min-height: 0;
}

.related-modules-title {
  font-size: var(--crm-text-lg);
  font-weight: 700;
  color: var(--crm-text-primary);
  letter-spacing: normal;
  padding: 10px 10px 6px;
  background: var(--crm-surface);
  flex-shrink: 0;
}

.mod-search {
  height: 34px;
  border-radius: 8px;
  border: 1px solid #e2e6ef;
  background: #f7f8fb;
  display: flex;
  align-items: center;
  padding: 0 10px;
  gap: 7px;
  margin: 0 10px 8px;
  color: var(--crm-text-muted);
  flex-shrink: 0;
}

.mod-search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: var(--crm-text-sm);
  color: var(--crm-text-primary);
  font-family: inherit;
}

.mod-search-input::placeholder {
  color: var(--crm-text-muted);
}

.module-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 10px 10px;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

/* ── Card ─────────────────────────────────────────────────────────────────── */
.mod-card {
  display: flex;
  flex-direction: column;
  /* Never let the card shrink: the list is a fixed-height flex column, so a
     default flex-shrink:1 would vertically compress cards (clipping/overlap)
     instead of scrolling the list. */
  flex-shrink: 0;
  border-radius: 10px;
  border: 1px solid #eef0f6;
  background: var(--crm-surface);
  margin-bottom: 8px;
  overflow: hidden;
  transition:
    box-shadow 0.16s,
    border-color 0.16s;
}

.mod-card:hover {
  box-shadow: 0 4px 16px rgba(29, 78, 216, 0.08);
  border-color: #dde3f5;
}

/* History uses the compact single-row variant */
.mod-card--row {
  flex-direction: row;
  align-items: center;
  padding: 10px 11px;
  cursor: pointer;
}

.mod-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 11px;
}

.mod-card--row .mod-head {
  padding: 0;
  flex: 1;
}

.mod-name {
  flex: 1;
  min-width: 0;
  font-size: var(--crm-text-md);
  font-weight: 600;
  color: var(--crm-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ── Body: preview record ─────────────────────────────────────────────────── */
.mod-body {
  padding: 0 11px 8px;
}

.mod-fields {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.mod-field {
  display: grid;
  grid-template-columns: 74px 1fr;
  gap: 8px;
  align-items: baseline;
}

.mod-field-label {
  font-size: var(--crm-text-xs);
  font-weight: 600;
  color: var(--crm-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mod-field-value {
  margin: 0;
  font-size: var(--crm-text-sm);
  color: var(--crm-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mod-empty-hint {
  font-size: var(--crm-text-sm);
  color: var(--crm-text-muted);
  padding: 2px 0;
}

/* ── Footer: full-width View all row ──────────────────────────────────────── */
.mod-viewall {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 8px 11px;
  border: none;
  border-top: 1px solid #f1f3f9;
  background: transparent;
  font-family: inherit;
  font-size: var(--crm-text-sm);
  font-weight: 600;
  color: var(--crm-accent);
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}

.mod-viewall:hover {
  background: var(--crm-accent-light);
  color: var(--crm-accent-hover);
}

.mod-viewall .pi {
  font-size: 0.7rem;
}

/* ── Header actions: compact icon buttons ─────────────────────────────────── */
.mod-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.mod-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}

.mod-action .pi {
  font-size: 0.72rem;
}

.mod-action:active {
  transform: scale(0.94);
}

.mod-action.create {
  background: var(--crm-accent-light);
  color: var(--crm-accent);
}

.mod-action.create:hover {
  background: #e0e7ff;
  color: #3730a3;
}

.mod-action.select {
  background: #f0fdf4;
  color: #16a34a;
}

.mod-action.select:hover {
  background: #dcfce7;
  color: #15803d;
}

.mod-empty {
  font-size: var(--crm-text-sm);
  color: var(--crm-text-muted);
  padding: 14px 4px;
  text-align: center;
}
</style>
