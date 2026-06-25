<script setup>
import { computed, ref } from 'vue'
import FieldRenderer from './FieldRenderer.vue'
import { usePermissions } from '../../../../composables/usePermissions.js'
import { formatAddress } from '../../../../utils/address.js'

const props = defineProps({
  title: { type: String, required: true },
  collapsible: { type: Boolean, default: true },
  defaultOpen: { type: Boolean, default: true },
  fieldKeys: { type: Array, required: true },
  fieldDefs: { type: Object, required: true },
  record: { type: Object, required: true },
  module: { type: String, default: '' },
  copyAddress: { type: Object, default: null },
})

const emit = defineEmits(['update-field'])

const { canEdit, canView } = usePermissions()

const open = ref(props.defaultOpen)

const formattedAddress = computed(() =>
  props.copyAddress ? formatAddress(props.record, props.copyAddress) : ''
)

const addressInline = computed(() =>
  formattedAddress.value
    ? formattedAddress.value.split('\n').filter(Boolean).join(' · ')
    : ''
)

// Flatten newlines to commas so Google Maps can parse the query
const flatAddress = computed(() =>
  formattedAddress.value.split('\n').filter(Boolean).join(', ')
)

const mapEmbedSrc = computed(() => {
  if (!flatAddress.value) return ''
  return `https://maps.google.com/maps?q=${encodeURIComponent(flatAddress.value)}&output=embed&z=14`
})

const mapUrl = computed(() => {
  if (!flatAddress.value) return ''
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(flatAddress.value)}`
})

function fieldVisible(key) {
  return canView(props.module, key)
}

function fieldEditable(key) {
  const def = props.fieldDefs[key]
  return canEdit(props.module, key, !!def?.editable)
}

function onFieldUpdate(key, value) {
  emit('update-field', { key, value })
}
</script>

<template>
  <div class="ap-card">
    <!-- Header -->
    <div
      class="ap-header"
      :style="open ? 'border-radius: 14px 14px 0 0' : 'border-radius: 14px'"
      @click="collapsible && (open = !open)"
    >
      <div class="ap-bar" />
      <span class="ap-title">{{ title }}</span>
      <i
        v-if="collapsible"
        class="ap-chevron pi pi-chevron-down"
        :class="{ collapsed: !open }"
      />
    </div>

    <!-- Body -->
    <div class="ap-body" :class="{ collapsed: !open }">

      <!-- Single navigation point: clicking the address line opens Google Maps -->
      <a
        v-if="formattedAddress"
        :href="mapUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="ap-inline-addr"
        @click.stop
      >
        <i class="pi pi-map-marker ap-inline-pin" />
        <span class="ap-inline-text">{{ addressInline }}</span>
        <i class="pi pi-external-link ap-inline-ext" />
      </a>

      <!-- Google Maps embed -->
      <div v-if="formattedAddress" class="ap-map-wrap">
        <iframe
          :src="mapEmbedSrc"
          class="ap-iframe"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          allowfullscreen
          title="Google Maps"
        />
      </div>

      <!-- No address yet: hint + fields in a 2-column grid -->
      <div v-else class="ap-empty-layout">
        <div class="ap-empty-hint">
          <i class="pi pi-map-marker" />
          <span>No address set — fill in the fields below</span>
        </div>
        <div class="ap-empty-fields">
          <div
            v-for="key in fieldKeys"
            v-show="fieldVisible(key)"
            :key="key"
            class="ap-field-row ap-field-row--stacked"
          >
            <span class="ap-field-lbl">{{ fieldDefs[key]?.label ?? key }}</span>
            <FieldRenderer
              :field-key="key"
              :field-def="fieldDefs[key] ?? { type: 'text', editable: false }"
              :value="record[key]"
              :editable="fieldEditable(key)"
              @update="onFieldUpdate(key, $event)"
            />
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
/* ── Card shell ─────────────────────────────────────────────────────────── */
.ap-card {
  background: var(--crm-surface);
  border-radius: var(--crm-radius-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  width: 100%;
  min-width: 0;
  overflow: visible;
}

/* ── Header ─────────────────────────────────────────────────────────────── */
.ap-header {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-5);
  border-radius: var(--crm-radius-lg);
  cursor: pointer;
  user-select: none;
  transition: background 0.15s;
}

.ap-header:hover {
  background: #fafbff;
}

.ap-bar {
  width: 3px;
  height: 1.125rem;
  background: var(--crm-accent);
  border-radius: var(--crm-radius);
  flex-shrink: 0;
}

.ap-title {
  flex: 1;
  min-width: 0;
  font-size: var(--crm-text-lg);
  font-weight: var(--crm-fw-bold);
  color: var(--crm-text-primary);
  letter-spacing: -0.01em;
}

.ap-chevron {
  flex-shrink: 0;
  color: #94a3b8;
  font-size: var(--crm-text-sm);
  transition: transform 0.2s ease;
}

.ap-chevron.collapsed {
  transform: rotate(-90deg);
}

/* ── Body ───────────────────────────────────────────────────────────────── */
.ap-body {
  overflow: hidden;
  transition: max-height 0.25s ease, opacity 0.2s ease;
  max-height: 4000px;
  opacity: 1;
  border-top: 1px solid var(--crm-border-light);
}

.ap-body.collapsed {
  max-height: 0;
  opacity: 0;
}

/* ── Address link row (single navigation point) ─────────────────────────── */
.ap-inline-addr {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-3) var(--sp-5);
  border-bottom: 1px solid var(--crm-border-light);
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s;
}

.ap-inline-addr:hover {
  background: var(--crm-accent-light, #eef2ff);
}

.ap-inline-pin {
  font-size: 13px;
  color: var(--crm-accent);
  flex-shrink: 0;
}

.ap-inline-text {
  flex: 1;
  min-width: 0;
  font-size: var(--crm-text-md);
  font-weight: var(--crm-fw-semi);
  color: var(--crm-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ap-inline-ext {
  font-size: 11px;
  color: var(--crm-text-muted);
  flex-shrink: 0;
}

/* ── Google Maps iframe ─────────────────────────────────────────────────── */
.ap-map-wrap {
  width: 100%;
  height: 210px;
  overflow: hidden;
}

.ap-iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}

/* ── Empty state layout (no address yet) ────────────────────────────────── */
.ap-empty-layout {
  padding: var(--sp-4) 0 var(--sp-3);
}

.ap-empty-hint {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  padding: 0 var(--sp-5) var(--sp-3);
  font-size: var(--crm-text-sm);
  color: var(--crm-text-muted);
}

.ap-empty-hint .pi {
  font-size: 13px;
  color: var(--crm-text-muted);
}

.ap-empty-fields {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
}

.ap-field-row--stacked {
  flex-direction: column;
  align-items: flex-start;
  padding: var(--sp-2) var(--sp-4);
  gap: var(--sp-1);
}

.ap-field-row--stacked .ap-field-lbl {
  width: auto;
}

/* ── Responsive ─────────────────────────────────────────────────────────── */
@media (max-width: 600px) {
  .ap-empty-fields {
    grid-template-columns: 1fr;
  }
}
</style>
