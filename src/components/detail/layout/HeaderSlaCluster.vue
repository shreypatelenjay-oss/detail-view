<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSlaTimers } from '../../../composables/useSlaTimers.js'

const { t } = useI18n()

const props = defineProps({
  record: { type: Object, default: () => ({}) },
  slaConfig: { type: Object, default: null },
})

// Build the raw timer descriptors from config + record field values.
const timerSources = computed(() => {
  const timers = props.slaConfig?.timers || []
  return timers.map((cfg) => ({
    key: cfg.key,
    label: cfg.label,
    deadline: props.record?.[cfg.deadlineField],
  }))
})

const { timers } = useSlaTimers(() => timerSources.value)

// ── Status pill ──────────────────────────────────────────────────────────
const statusValue = computed(() => {
  const field = props.slaConfig?.statusField
  return field ? props.record?.[field] : ''
})

const statusColor = computed(() => {
  const map = props.slaConfig?.statusColors || {}
  return map[statusValue.value] || 'gray'
})

// ── Responsive overflow ──────────────────────────────────────────────────
// Collapse all timer pills into the popup on narrow viewports; otherwise show
// up to `maxVisible` (default 2) inline and push the rest into the "+N" popup.
const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1280)

function onResize() {
  viewportWidth.value = window.innerWidth
}

const effectiveMax = computed(() => {
  if (viewportWidth.value < 768) return 0
  return props.slaConfig?.maxVisible ?? 2
})

const visibleTimers = computed(() => timers.value.slice(0, effectiveMax.value))
const overflowTimers = computed(() => timers.value.slice(effectiveMax.value))

const hasContent = computed(() => timers.value.length > 0 || !!statusValue.value)

// ── Overflow popup (pattern mirrors TagRow.vue) ──────────────────────────
const showOverflow = ref(false)

function toggleOverflow() {
  showOverflow.value = !showOverflow.value
}
function closeOverflow() {
  showOverflow.value = false
}
function onDocClick(e) {
  if (!e.target.closest('.sla-overflow')) closeOverflow()
}
watch(showOverflow, (open) => {
  if (open) document.addEventListener('click', onDocClick, true)
  else document.removeEventListener('click', onDocClick, true)
})
// Close the popup once nothing is left to overflow.
watch(overflowTimers, (list) => {
  if (!list.length) closeOverflow()
})

onMounted(() => window.addEventListener('resize', onResize))
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  document.removeEventListener('click', onDocClick, true)
})
</script>

<template>
  <div v-if="hasContent" class="sla-cluster">
    <!-- Record status pill (always visible) -->
    <span
      v-if="statusValue"
      class="sla-status"
      :class="`sla-status--${statusColor}`"
      :title="statusValue"
    >
      {{ statusValue }}
    </span>

    <!-- Inline timer pills -->
    <span
      v-for="timer in visibleTimers"
      :key="timer.key"
      class="sla-timer"
      :class="{ 'sla-timer--expired': timer.expired }"
      :title="timer.label"
    >
      <span class="sla-timer-label">{{ timer.label }}</span>
      <span v-if="timer.expired" class="sla-timer-badge">{{ t('header.sla.expired') }}</span>
      <span v-else class="sla-timer-value">{{ timer.display }}</span>
    </span>

    <!-- Overflow "+N" button + popup -->
    <div v-if="overflowTimers.length" class="sla-overflow">
      <button
        class="sla-more-btn"
        type="button"
        :aria-expanded="showOverflow"
        :title="t('header.sla.moreTimers', { count: overflowTimers.length })"
        @click.stop="toggleOverflow"
      >
        +{{ overflowTimers.length }}
      </button>

      <div v-if="showOverflow" class="sla-popup sla-overflow">
        <div class="sla-popup-header">
          <span>{{ t('header.sla.title') }}</span>
          <button class="sla-popup-close" type="button" @click.stop="closeOverflow">
            <i class="pi pi-times" />
          </button>
        </div>
        <div class="sla-popup-body">
          <div
            v-for="timer in overflowTimers"
            :key="timer.key"
            class="sla-popup-row"
            :class="{ 'sla-popup-row--expired': timer.expired }"
          >
            <span class="sla-popup-row-label">{{ timer.label }}</span>
            <span v-if="timer.expired" class="sla-timer-badge">{{
              t('header.sla.expired')
            }}</span>
            <span v-else class="sla-popup-row-value">{{ timer.display }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sla-cluster {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
  overflow: hidden;
  flex-shrink: 1;
}

/* Status pill */
.sla-status {
  display: inline-flex;
  align-items: center;
  height: 1.5rem;
  padding: 0 0.5rem;
  border-radius: 999px;
  font-size: var(--crm-text-xs);
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  white-space: nowrap;
  max-width: 9rem;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sla-status--red {
  background: #fee2e2;
  color: #b91c1c;
}
.sla-status--green {
  background: #dcfce7;
  color: #15803d;
}
.sla-status--amber {
  background: #fef3c7;
  color: #92400e;
}
.sla-status--gray {
  background: #e2e8f0;
  color: #475569;
}

/* Timer pill */
.sla-timer {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 1.5rem;
  padding: 0 0.5rem;
  border-radius: 999px;
  background: #eef2ff;
  border: 1px solid #c7d2fe;
  font-size: var(--crm-text-xs);
  font-weight: 600;
  white-space: nowrap;
}

.sla-timer-label {
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  font-size: 10px;
  font-weight: 700;
}

.sla-timer-value {
  color: #3730a3;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

.sla-timer--expired {
  background: #fee2e2;
  border-color: #fecaca;
}

.sla-timer--expired .sla-timer-label {
  color: #b91c1c;
}

.sla-timer-badge {
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  height: 1rem;
  border-radius: 999px;
  background: #dc2626;
  color: #fff;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

/* Overflow "+N" button */
.sla-overflow {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
}

.sla-more-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 1.5rem;
  min-width: 1.75rem;
  padding: 0 0.5rem;
  border: none;
  border-radius: 999px;
  background: #e2e8f0;
  color: #3730a3;
  font-size: var(--crm-text-xs);
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}

.sla-more-btn:hover {
  background: #c7d2fe;
  color: #1e3a8a;
}

/* Popup */
.sla-popup {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  z-index: 120;
  width: max-content;
  min-width: 13rem;
  max-width: 18rem;
  background: var(--crm-surface);
  border: 1px solid #e2e8f0;
  border-radius: var(--crm-radius-lg);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.14);
  padding: var(--sp-2);
}

.sla-popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  padding: 0 0.25rem 0.375rem;
  margin-bottom: 0.375rem;
  border-bottom: 1px solid #f1f5f9;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #64748b;
}

.sla-popup-close {
  width: 1.125rem;
  height: 1.125rem;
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

.sla-popup-close:hover {
  background: #fee2e2;
  color: #dc2626;
}

.sla-popup-body {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  max-height: 14rem;
  overflow-y: auto;
}

.sla-popup-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: 0.375rem 0.5rem;
  border-radius: 0.5rem;
  background: #f8fafc;
}

.sla-popup-row--expired {
  background: #fef2f2;
}

.sla-popup-row-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #475569;
}

.sla-popup-row-value {
  font-size: var(--crm-text-xs);
  font-weight: 700;
  color: #3730a3;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
