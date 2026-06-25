<script setup>
import { ref, watch } from 'vue'
import ActivityTimeline from './ActivityTimeline.vue'
import QuickActivityForm from './QuickActivityForm.vue'

const props = defineProps({
  config: { type: Object, required: true },
  record: { type: Object, required: true },
})

const emit = defineEmits(['add-activity'])

const activities = ref([...(props.record.activities ?? [])])

watch(
  () => props.record,
  (r) => {
    activities.value = [...(r.activities ?? [])]
  }
)
const activeSubTab = ref(props.config.subTabs?.[0] ?? 'All')
const activeForm = ref(null)
const open = ref(true)

const btnMeta = {
  meeting: { label: 'Meeting', bg: '#eef2ff', color: '#4338ca', icon: 'pi pi-calendar' },
  task: { label: 'Task', bg: '#ecfdf5', color: '#047857', icon: 'pi pi-check-circle' },
  comment: { label: 'Comment', bg: '#f1f5f9', color: '#475569', icon: 'pi pi-comments' },
  call: { label: 'Call', bg: '#dcfce7', color: '#15803d', icon: 'pi pi-phone' },
  email: { label: 'Email', bg: '#dbeafe', color: 'var(--crm-accent)', icon: 'pi pi-envelope' },
}

function addActivity(activity) {
  const nextActivity = { ...activity, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
  activities.value.unshift(nextActivity)
  emit('add-activity', nextActivity)
  activeForm.value = null
}

function toggleForm(type) {
  activeForm.value = activeForm.value === type ? null : type
}
</script>

<template>
  <div class="activity-panel">
    <!-- Header -->
    <div
      class="activity-panel-header"
      :style="open ? 'border-radius: 14px 14px 0 0' : 'border-radius: 14px'"
      @click="open = !open"
    >
      <div class="card-bar" />
      <span class="card-title">{{ config.title || 'History' }}</span>

      <!-- Type buttons in header -->
      <div class="ap-header-actions" @click.stop>
        <button
          v-for="type in config.activityTypes"
          :key="type"
          class="qa-type-btn"
          :class="{ active: activeForm === type }"
          :style="{ background: btnMeta[type]?.bg, color: btnMeta[type]?.color }"
          @click="toggleForm(type)"
        >
          <i :class="btnMeta[type]?.icon" />
          {{ btnMeta[type]?.label }}
        </button>
      </div>

      <i class="card-toggle-icon pi pi-chevron-down" :class="{ collapsed: !open }" />
    </div>

    <!-- Body -->
    <div class="activity-panel-body" :class="{ collapsed: !open }">
      <div style="padding: 0 16px 16px">
        <!-- Inline form -->
        <QuickActivityForm
          v-if="activeForm"
          :type="activeForm"
          @submit="addActivity"
          @cancel="activeForm = null"
        />

        <!-- Sub-tab filters -->
        <div v-if="config.subTabs?.length" class="activity-sub-tabs">
          <button
            v-for="st in config.subTabs"
            :key="st"
            class="activity-sub-tab"
            :class="{ active: activeSubTab === st }"
            @click="activeSubTab = st"
          >
            {{ st }}
          </button>
        </div>

        <!-- Timeline -->
        <ActivityTimeline :activities="activities" :active-filter="activeSubTab" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.activity-panel {
  background: var(--crm-surface);
  border-radius: var(--crm-radius-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  width: 100%;
  min-width: 0;
  overflow: visible;
}

.activity-panel-header {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-5);
  cursor: pointer;
  user-select: none;
  transition: background 0.15s;
  flex-wrap: wrap;
}

.activity-panel-header:hover {
  background: #fafbff;
}

.card-bar {
  width: 3px;
  height: var(--sp-3);
  background: var(--crm-accent);
  border-radius: var(--crm-radius);
  flex-shrink: 0;
}

.card-title {
  font-size: var(--crm-text-md);
  font-weight: var(--crm-fw-bold);
  color: var(--crm-text-primary);
  letter-spacing: 0.1px;
  flex: 1;
  min-width: 0;
}

.card-toggle-icon {
  color: #94a3b8;
  flex-shrink: 0;
  transition: transform 0.2s ease;
  font-size: var(--crm-text-sm);
}

.card-toggle-icon.collapsed {
  transform: rotate(-90deg);
}

.activity-panel-body {
  overflow: hidden;
  transition:
    max-height 0.3s ease,
    opacity 0.2s ease;
  max-height: 3000px;
  opacity: 1;
}

.activity-panel-body.collapsed {
  max-height: 0;
  opacity: 0;
}

/* Header action buttons */
.ap-header-actions {
  display: flex;
  gap: 0.3125rem;
  flex-wrap: wrap;
  align-items: center;
}

.qa-type-btn {
  padding: var(--sp-2) var(--sp-3);
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-semi);
  border-radius: var(--crm-radius-full);
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 0.3125rem;
  cursor: pointer;
  transition:
    opacity 0.15s,
    transform 0.1s,
    box-shadow 0.15s;
  white-space: nowrap;
  font-family: inherit;
}

.qa-type-btn:hover {
  opacity: 0.85;
  transform: translateY(-1px);
}

.qa-type-btn.active {
  box-shadow: 0 0 0 2.5px currentColor;
}

/* Sub-tabs */
.activity-sub-tabs {
  display: flex;
  gap: 0;
  margin-bottom: var(--sp-3);
  background: #f7f8fb;
  border-radius: var(--crm-radius-lg);
  padding: var(--sp-1);
  flex-wrap: wrap;
}

.activity-sub-tab {
  flex: 1;
  height: 2.125rem;
  border: none;
  border-radius: var(--crm-radius);
  background: transparent;
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-medium);
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
  white-space: nowrap;
  padding: 0 var(--sp-2);
  min-width: 0;
}

.activity-sub-tab.active {
  background: var(--crm-accent-light);
  color: var(--crm-accent);
  font-weight: var(--crm-fw-bold);
}

.activity-sub-tab:hover:not(.active) {
  background: #f1f5f9;
  color: #334155;
}

@media (max-width: 600px) {
  .activity-sub-tab {
    flex: 0 1 auto;
    padding: 0 var(--sp-3);
  }
}
</style>
