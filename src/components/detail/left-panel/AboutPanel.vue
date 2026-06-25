<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import FieldRenderer from '../center-column/tab-panels/FieldRenderer.vue'

const props = defineProps({
  fields: { type: Object, required: true },
  fieldKeys: { type: Array, required: true },
  record: { type: Object, required: true },
  moduleLabel: { type: String, default: 'Record' },
  actions: { type: Array, default: () => [] },
})

const emit = defineEmits(['update-field', 'action'])

const { t } = useI18n()
const collapsed = ref(false)

function onFieldUpdate(key, value) {
  emit('update-field', { key, value })
}
</script>

<template>
  <div class="about-panel">
    <!-- Header: title · collapse -->
    <div class="about-panel-header">
      <span class="about-title">About this {{ moduleLabel }}</span>
      <button
        class="ab-chevron"
        :aria-label="collapsed ? t('common.expand') : t('common.collapse')"
        :aria-expanded="!collapsed"
        @click="collapsed = !collapsed"
      >
        <i
          class="about-toggle-icon pi pi-chevron-down"
          :class="{ collapsed }"
          aria-hidden="true"
        ></i>
      </button>
    </div>

    <!-- Fields body — stacked layout: label on top, value below -->
    <div class="about-panel-body" :class="{ collapsed }">
      <div class="about-fields">
        <div v-for="key in fieldKeys" :key="key" class="about-field">
          <div class="field-lbl">{{ fields[key]?.label }}</div>
          <FieldRenderer
            :field-key="key"
            :field-def="fields[key]"
            :value="record[key]"
            :editable="fields[key]?.editable"
            :verified-at="fields[key]?.verifiedAtKey ? record[fields[key].verifiedAtKey] : null"
            :actions="actions"
            size="sm"
            @update="onFieldUpdate(key, $event)"
            @action="emit('action', $event)"
          />
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.about-panel {
  border-top: 1px solid var(--crm-border);
  padding: var(--sp-2);
  margin-top: var(--sp-1);
}

.about-panel-header {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  width: 100%;
}

.about-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--crm-text-lg);
  font-weight: var(--crm-fw-bold);
  color: var(--crm-text-primary);
  letter-spacing: -0.01em;
}

.ab-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--sp-5, 1.5rem);
  height: var(--sp-5, 1.5rem);
  border: none;
  background: none;
  cursor: pointer;
  flex-shrink: 0;
}

.about-toggle-icon {
  color: var(--crm-text-label);
  transition: transform 0.2s ease;
  font-size: var(--crm-text-sm);
}

.about-toggle-icon.collapsed {
  transform: rotate(-90deg);
}

/* Expand/collapse body */
.about-panel-body {
  overflow: hidden;
  transition:
    max-height 0.25s ease,
    opacity 0.2s ease;
  max-height: 1200px;
  opacity: 1;
  margin-top: var(--sp-3);
}

.about-panel-body.collapsed {
  max-height: 0;
  opacity: 0;
  margin-top: 0;
}

/* Fields: stacked — label above value */
.about-fields {
  padding-left: var(--sp-1);
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
}

.about-field {
  display: flex;
  flex-direction: column;
}

.field-lbl {
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-semi);
  color: var(--crm-text-label);
  letter-spacing: normal;
  margin-bottom: var(--sp-1);
}

/* Keep email/phone on a single line that truncates with an ellipsis at all
   times (not just on hover). This avoids the vertical jump that happened when the
   value collapsed from a wrapped multi-line block to one line as the drawer
   opened — now the height never changes. The row also never wraps, so the
   "+N more" badge stays in place and the value column shrinks to make room for
   the drawer instead of the badge dropping to the next line. */
:deep(.fr-display-row) {
  flex-wrap: nowrap;
}

:deep(.field-phone) {
  overflow: hidden;
}

:deep(.field-email),
:deep(.field-phone .phone-num) {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Quick-action icons (call / sms / whatsapp / email) render flat in this panel —
   no resting background fill; the colour still appears on hover for feedback. */
:deep(.field-action-btn:not(:hover)) {
  background: transparent;
}
</style>
