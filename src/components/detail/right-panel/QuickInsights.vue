<script setup>
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import DatePicker from 'primevue/datepicker'
import Select from 'primevue/select'
import { useUsersStore } from '../../../stores/usersStore.js'
import { differenceInCalendarDays, formatDateOnly, parseDateOnly } from '../../../utils/date.js'

const props = defineProps({
  record: { type: Object, required: true },
  users: { type: Array, default: null },
  config: { type: Object, default: () => ({}) },
})

const usersStore = useUsersStore()
const { users: storeUsers } = storeToRefs(usersStore)

// Prefer caller-provided users; otherwise fall back to the workspace directory.
const users = computed(() => props.users ?? storeUsers.value)

// Per-row visibility — modules without a follow-up workflow (e.g. accounts,
// bugs) set `showFollowUp: false` to hide the Next Follow-Up row entirely.
const showFollowUp = computed(() => props.config.showFollowUp !== false)

// Field-name resolver — maps QuickInsights' generic slots to per-module
// record fields. Defaults match the original (Leads-shaped) record schema.
const fields = computed(() => ({
  followUp: props.config.followUpField ?? 'followUpDate',
  followUpType: props.config.followUpTypeField ?? 'followUpType',
  followUpTime: props.config.followUpTimeField ?? 'followUpTime',
  assigned: props.config.assignedField ?? 'assignedTo',
  lastContacted: props.config.lastContactedField ?? 'lastContacted',
  lastActivity: props.config.lastActivityField ?? 'lastActivityDesc',
}))

const emit = defineEmits(['update-followup', 'update-assigned'])

const showFollowupPicker = ref(false)
const showAssignedDropdown = ref(false)
const userSearchQuery = ref('')
const assignBtnRef = ref(null)
const popupStyle = ref({})

function openAssignPopup() {
  if (showAssignedDropdown.value) {
    showAssignedDropdown.value = false
    return
  }
  const btn = assignBtnRef.value
  if (!btn) return
  const rect = btn.getBoundingClientRect()
  const width = 220
  const popupHeight = 280 // approximate max height of the popup
  const margin = 8

  const spaceRight = window.innerWidth - rect.right
  let left = spaceRight >= width + margin ? rect.right + 4 : rect.left - width - 4
  left = Math.max(margin, Math.min(left, window.innerWidth - width - margin))

  // Flip above the button if there isn't enough space below
  const spaceBelow = window.innerHeight - rect.bottom
  const top =
    spaceBelow >= popupHeight + margin
      ? rect.top
      : Math.max(margin, rect.bottom - popupHeight)

  popupStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
    width: `${width}px`,
  }
  userSearchQuery.value = ''
  showAssignedDropdown.value = true
}

// Pick an assignee, then close the dropdown. (A method, not a multi-statement
// inline handler — those don't survive Prettier/Vue template parsing.)
function assignUser(name) {
  emit('update-assigned', name)
  showAssignedDropdown.value = false
}

watch(
  () => props.record.id,
  () => {
    showFollowupPicker.value = false
    showAssignedDropdown.value = false
  }
)

const draftFollowupType = ref('')
const draftFollowupDate = ref(null)
const draftHour = ref(9)
const draftMinute = ref('00')
const draftAmpm = ref('AM')

const typeOptions = ['Call', 'Email', 'Meeting', 'SMS']

const hours = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

const openFollowupPicker = () => {
  draftFollowupType.value = props.record[fields.value.followUpType] || 'Call'
  draftFollowupDate.value = parseDateOnly(props.record[fields.value.followUp])

  if (props.record[fields.value.followUpTime]) {
    const [h24, m] = props.record[fields.value.followUpTime].split(':').map(Number)
    draftAmpm.value = h24 >= 12 ? 'PM' : 'AM'
    draftHour.value = h24 % 12 || 12
    draftMinute.value = String(m).padStart(2, '0')
  } else {
    draftHour.value = 9
    draftMinute.value = '00'
    draftAmpm.value = 'AM'
  }

  showFollowupPicker.value = true
}

const cancelFollowup = () => {
  emit('update-followup', { type: '', date: '', time: '' })
  showFollowupPicker.value = false
}

const saveFollowup = () => {
  const formattedDate = draftFollowupDate.value ? formatDateOnly(draftFollowupDate.value) : ''
  let h24 = draftHour.value % 12
  if (draftAmpm.value === 'PM') h24 += 12
  const formattedTime = `${String(h24).padStart(2, '0')}:${draftMinute.value}`
  emit('update-followup', {
    type: draftFollowupType.value,
    date: formattedDate,
    time: formattedTime,
  })
  showFollowupPicker.value = false
}

const availableUsers = computed(() =>
  users.value.filter(
    (u) =>
      !userSearchQuery.value || u.name.toLowerCase().includes(userSearchQuery.value.toLowerCase())
  )
)

const isFollowupOverdue = computed(() => {
  const dueDate = parseDateOnly(props.record[fields.value.followUp])
  if (!dueDate) return false
  return differenceInCalendarDays(dueDate, new Date()) < 0
})

const followupStatus = computed(() => {
  const dueDate = parseDateOnly(props.record[fields.value.followUp])
  if (!dueDate) return ''
  const days = differenceInCalendarDays(dueDate, new Date())
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `${days}d remaining`
})

// Template-friendly accessors so the template stays readable.
const followUpType = computed(() => props.record[fields.value.followUpType])
const followUpDate = computed(() => props.record[fields.value.followUp])
const followUpTime = computed(() => props.record[fields.value.followUpTime])
const hasFollowup = computed(() => !!parseDateOnly(followUpDate.value))
const assignedTo = computed(() => props.record[fields.value.assigned])
const lastContacted = computed(() => props.record[fields.value.lastContacted])
const lastActivity = computed(() => props.record[fields.value.lastActivity])

const lastActivityTime = computed(() => {
  const ts = lastContacted.value
  if (!ts) return ''
  const diff = Date.now() - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return `${Math.floor(days / 7)}w ago`
})

function formatFollowupDate(iso, time) {
  const parsed = parseDateOnly(iso)
  if (!parsed) return '—'
  const date = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  if (!time) return date
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${date} · ${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}
</script>

<template>
  <div class="rp-sticky">
    <div class="quick-insights-box">
      <div class="quick-insights-title">Quick Insights</div>

      <!-- Next Follow-Up -->
      <div
        v-if="showFollowUp"
        class="insight-row"
        :class="{ 'insight-row--overdue': isFollowupOverdue }"
      >
        <div class="insight-row-header">
          <span class="insight-lbl">Next Follow-Up</span>
          <span
            class="insight-extra"
            :style="{
              color: isFollowupOverdue ? '#dc2626' : followupStatus ? '#16a34a' : '#6b7280',
            }"
          >
            {{ followupStatus }}
          </span>
        </div>
        <div class="insight-edit-trigger">
          <div class="insight-value-group">
            <span
              v-if="hasFollowup"
              class="insight-val"
              :style="{
                color: isFollowupOverdue ? '#dc2626' : followupStatus ? '#16a34a' : undefined,
              }"
            >
              {{ followUpType ? followUpType + ' · ' : ''
              }}{{ formatFollowupDate(followUpDate, followUpTime) }}
            </span>
            <button v-else type="button" class="insight-cta" @click="openFollowupPicker">
              <i class="pi pi-plus"></i>
              <span>Schedule follow-up</span>
            </button>
          </div>
          <button
            v-if="hasFollowup"
            class="insight-edit-btn"
            title="Edit follow-up date"
            @click="openFollowupPicker"
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <path
                d="M1 10L2.5 10L8.5 4L7 2.5L1 8.5L1 10Z"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linejoin="round"
              />
              <path
                d="M6 3.5L7.5 5"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </div>
        <div v-if="showFollowupPicker" class="fp-card">
          <!-- Type dropdown -->
          <div class="fp-field-row">
            <i class="pi pi-tag fp-field-icon"></i>
            <Select
              v-model="draftFollowupType"
              :options="typeOptions"
              placeholder="Follow-up type"
              filter
              filter-placeholder="Search…"
              panel-class="qi-fp-sel-panel"
              class="fp-type-select"
            />
          </div>

          <!-- Date -->
          <div class="fp-field-row">
            <i class="pi pi-calendar fp-field-icon"></i>
            <DatePicker
              v-model="draftFollowupDate"
              date-format="M d, yy"
              placeholder="Pick a date"
              show-button-bar
              panel-class="crm-cal-panel"
              class="fp-datepicker"
            />
          </div>

          <!-- Time -->
          <div class="fp-field-row">
            <i class="pi pi-clock fp-field-icon"></i>
            <div class="fp-time-group">
              <Select
                v-model="draftHour"
                :options="hours"
                scroll-height="160px"
                filter
                filter-placeholder="Search…"
                panel-class="qi-fp-sel-panel qi-fp-sel-panel--center"
                class="fp-time-sel"
              />
              <span class="fp-colon">:</span>
              <Select
                v-model="draftMinute"
                :options="minutes"
                scroll-height="160px"
                filter
                filter-placeholder="Search…"
                panel-class="qi-fp-sel-panel qi-fp-sel-panel--center"
                class="fp-time-sel"
              />
              <Select
                v-model="draftAmpm"
                :options="['AM', 'PM']"
                filter
                filter-placeholder="Search…"
                panel-class="qi-fp-sel-panel qi-fp-sel-panel--center"
                class="fp-time-sel fp-time-sel--ampm"
              />
            </div>
          </div>

          <!-- Actions -->
          <div class="fp-actions">
            <button class="fp-btn fp-btn--cancel" @click="cancelFollowup">Cancel</button>
            <button class="fp-btn fp-btn--save" @click="saveFollowup">
              <i class="pi pi-check"></i> Save
            </button>
          </div>
        </div>
      </div>

      <!-- Last Activity -->
      <div class="insight-row">
        <div class="insight-row-header">
          <span class="insight-lbl">Last Activity</span>
          <span class="insight-value-group">
            <span class="dot" style="background: #64748b" />
            <span class="last-activity-time">{{ lastActivityTime }}</span>
          </span>
        </div>
        <div class="last-activity-body">
          <div class="last-activity-desc">
            {{ lastActivity || (lastContacted ? 'Email opened' : 'No activity') }}
          </div>
        </div>
      </div>

      <!-- Assigned To -->
      <div
        v-click-outside="() => (showAssignedDropdown = false)"
        class="insight-row assigned-row-no-border"
      >
        <div class="insight-lbl">{{ config.assignedLabel ?? 'Assigned To' }}</div>
        <div class="insight-edit-trigger">
          <div class="insight-value-group">
            <div class="assigned-avatar">
              {{ getInitials(assignedTo || 'U') }}
            </div>
            <span class="insight-val">{{ assignedTo || 'Not assigned' }}</span>
          </div>
          <button
            ref="assignBtnRef"
            class="insight-edit-btn"
            title="Reassign"
            @click.stop="openAssignPopup"
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <path
                d="M1 10L2.5 10L8.5 4L7 2.5L1 8.5L1 10Z"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linejoin="round"
              />
              <path
                d="M6 3.5L7.5 5"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </div>

        <!-- Floating popup — fixed so it escapes overflow clipping -->
        <div v-if="showAssignedDropdown" class="assign-popup" :style="popupStyle">
          <div class="assign-popup-header">
            <span>Assign To</span>
            <button class="assign-popup-close" @click="showAssignedDropdown = false">
              <i class="pi pi-times" />
            </button>
          </div>
          <div class="assign-search-wrap">
            <i class="pi pi-search assign-search-icon" />
            <input
              v-model="userSearchQuery"
              class="assign-search"
              placeholder="Search people…"
              autocomplete="off"
            />
          </div>
          <div class="assign-list">
            <div
              v-for="user in availableUsers"
              :key="user.name"
              class="assign-item"
              :class="{ active: assignedTo === user.name }"
              @click="assignUser(user.name)"
            >
              <div class="assign-avatar" :style="{ background: user.bg, color: user.color }">
                {{ getInitials(user.name) }}
              </div>
              <div class="assign-item-info">
                <span class="assign-item-name">{{ user.name }}</span>
                <span class="assign-item-role">{{ user.role }}</span>
              </div>
              <i v-if="assignedTo === user.name" class="pi pi-check assign-check" />
            </div>
            <div v-if="!availableUsers.length" class="assign-empty">No people found</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rp-sticky {
  position: sticky;
  top: 0;
  z-index: 2;
  flex-shrink: 0;
  border-bottom: 1px solid #eaecf2;
  padding: var(--sp-2) var(--sp-3);
  background: var(--crm-surface);
}

.quick-insights-box {
  background: var(--crm-surface);
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-lg);
  padding: 0;
  box-shadow: var(--crm-shadow-sm);
  overflow: hidden;
}

.quick-insights-title {
  font-size: var(--crm-text-lg);
  font-weight: var(--crm-fw-bold);
  color: #1e293b;
  letter-spacing: normal;
  padding: var(--sp-2) var(--sp-3) var(--sp-2);
  border-bottom: 1px solid #f1f5f9;
}

.insight-row {
  padding: var(--sp-2) var(--sp-3);
  border-bottom: 1px solid #eaecf2;
  position: relative;
}

.insight-row--overdue {
  border-left: 3px solid #dc2626;
  padding-left: 0.5625rem;
  background: linear-gradient(90deg, rgba(220, 38, 38, 0.04) 0%, transparent 60%);
}

.insight-row-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-bottom: var(--sp-1);
}

.insight-lbl {
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-bold);
  color: var(--crm-text-label);
  letter-spacing: normal;
}

.insight-val {
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-semi);
  color: var(--crm-text-primary);
  word-break: break-word;
}

/* Empty-state CTA — replaces a bare "—" for an unset, schedulable field */
.insight-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  background: none;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-semi);
  color: var(--crm-accent-hover);
  cursor: pointer;
}

.insight-cta:hover {
  color: var(--crm-accent-hover);
  text-decoration: underline;
}

.insight-cta .pi {
  font-size: var(--crm-text-xs);
}

.insight-extra {
  font-size: var(--crm-text-xs);
  font-weight: var(--crm-fw-semi);
  color: var(--crm-text-secondary);
}

.dot {
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.last-activity-body {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}

.last-activity-desc {
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-semi);
  color: var(--crm-text-primary);
  line-height: 1.4;
}

.last-activity-time {
  font-size: var(--crm-text-xs);
  color: #64748b;
  font-weight: var(--crm-fw-medium);
}

.insight-edit-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
  gap: var(--sp-2);
}

.insight-value-group {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
}

.insight-edit-btn {
  opacity: 0;
  width: 1.75rem;
  height: 1.75rem;
  border: none;
  background: var(--crm-accent-light);
  border-radius: 0.375rem;
  color: var(--crm-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.18s;
  flex-shrink: 0;
  cursor: pointer;
  font-family: inherit;
}

.insight-row:hover .insight-edit-btn {
  opacity: 1;
}

.insight-edit-btn:hover {
  background: #e0e7ff;
  color: #3730a3;
}

@media (hover: none) {
  .insight-edit-btn {
    opacity: 1;
  }
}

/* ── Follow-up compact card ───────────────────────────────────────────── */
.fp-card {
  margin-top: var(--sp-2);
  border: 1px solid #e2e8f0;
  border-radius: 0.625rem;
  background: var(--crm-surface);
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.07);
  overflow: visible;
  animation: fadeIn 0.14s ease-out;
}

/* Field rows */
.fp-field-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.5rem;
  border-bottom: 1px solid #f1f5f9;
}

.fp-field-row:last-of-type {
  border-bottom: none;
}

.fp-field-icon {
  font-size: 0.65rem;
  color: #94a3b8;
  flex-shrink: 0;
  width: 0.75rem;
  text-align: center;
}

/* ── Shared trigger style for all Select + DatePicker inputs ── */
:deep(.fp-type-select),
:deep(.fp-datepicker) {
  flex: 1;
}

:deep(.fp-type-select .p-select),
:deep(.fp-time-sel .p-select) {
  width: 100%;
  height: 1.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background: #f8fafc;
  transition:
    border-color 0.13s,
    box-shadow 0.13s;
}

:deep(.fp-type-select .p-select:hover),
:deep(.fp-time-sel .p-select:hover) {
  border-color: #c7d2fe;
  background: #fff;
}

:deep(.fp-type-select .p-select.p-focus),
:deep(.fp-time-sel .p-select.p-focus) {
  border-color: var(--crm-accent);
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.15);
  background: #fff;
}

:deep(.fp-type-select .p-select-label) {
  font-size: 0.75rem;
  font-family: inherit;
  padding: 0 0.375rem;
  line-height: 1.75rem;
  color: #334155;
}

:deep(.fp-time-sel .p-select-label) {
  font-size: 0.75rem;
  font-family: inherit;
  padding: 0 0.25rem;
  line-height: 1.75rem;
  color: #334155;
  text-align: center;
}

:deep(.fp-type-select .p-select-dropdown),
:deep(.fp-time-sel .p-select-dropdown) {
  width: 1.375rem;
  color: #94a3b8;
}

:deep(.fp-datepicker .p-datepicker-input) {
  width: 100%;
  height: 1.75rem;
  padding: 0 0.375rem;
  font-size: 0.75rem;
  font-family: inherit;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  color: #334155;
  background: #f8fafc;
  transition:
    border-color 0.13s,
    box-shadow 0.13s;
}

:deep(.fp-datepicker .p-datepicker-input:hover) {
  border-color: #c7d2fe;
  background: #fff;
}

:deep(.fp-datepicker .p-datepicker-input:focus) {
  outline: none;
  border-color: var(--crm-accent);
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.15);
  background: #fff;
}

/* Time group */
.fp-time-group {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  flex: 1;
  min-width: 0;
}

.fp-time-sel {
  flex: 1;
  min-width: 0;
}
.fp-time-sel--ampm {
  flex: 0 0 3.5rem;
}

.fp-colon {
  font-size: 0.75rem;
  font-weight: 700;
  color: #cbd5e1;
  flex-shrink: 0;
}

/* Actions */
.fp-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.25rem;
  padding: 0.3rem 0.5rem;
  border-top: 1px solid #f1f5f9;
}

.fp-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  height: 1.625rem;
  padding: 0 0.625rem;
  border-radius: 0.3rem;
  font-size: 0.7rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.13s;
}

.fp-btn--cancel {
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
}
.fp-btn--cancel:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}
.fp-btn--save {
  border: none;
  background: var(--crm-accent);
  color: #fff;
}
.fp-btn--save:hover {
  background: var(--crm-accent-hover);
}
.fp-btn i {
  font-size: 0.6rem;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.assigned-avatar {
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  background: #c6d2ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.5rem;
  font-weight: var(--crm-fw-bold);
  color: #432dd7;
  flex-shrink: 0;
}

.assigned-row-no-border {
  position: relative;
  border-bottom: none;
}

/* ── Assign popup ────────────────────────────────────────────────────── */
.assign-popup {
  position: fixed;
  background: var(--crm-surface);
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow:
    0 20px 48px rgba(15, 23, 42, 0.16),
    0 4px 12px rgba(15, 23, 42, 0.08);
  z-index: 9999;
  overflow: hidden;
  animation: fadeIn 0.16s cubic-bezier(0.2, 0.8, 0.4, 1);
}

.assign-popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.625rem 0.75rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: normal;
  border-bottom: 1px solid #f1f5f9;
}

.assign-popup-close {
  width: 1.375rem;
  height: 1.375rem;
  border: none;
  background: #f1f5f9;
  border-radius: 5px;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 0.625rem;
  font-family: inherit;
  transition:
    background 0.12s,
    color 0.12s;
}

.assign-popup-close:hover {
  background: #e2e8f0;
  color: #1e293b;
}

.assign-search-wrap {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.625rem;
  border-bottom: 1px solid #f1f5f9;
  background: #f8fafc;
}

.assign-search-icon {
  font-size: 0.625rem;
  color: #94a3b8;
  flex-shrink: 0;
}

.assign-search {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.8125rem;
  font-family: inherit;
  color: #1e293b;
}

.assign-search::placeholder {
  color: #94a3b8;
}

.assign-list {
  max-height: 12rem;
  overflow-y: auto;
  padding: 0.25rem;
}

.assign-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.12s;
}

.assign-item:hover {
  background: #f1f5f9;
}
.assign-item.active {
  background: var(--crm-accent-light);
}

.assign-avatar {
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.5625rem;
  font-weight: 700;
  flex-shrink: 0;
}

.assign-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.assign-item-name {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.assign-item.active .assign-item-name {
  color: var(--crm-accent);
}

.assign-item-role {
  font-size: 0.6875rem;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.assign-check {
  font-size: 0.6875rem;
  color: var(--crm-accent);
  flex-shrink: 0;
}

.assign-empty {
  font-size: 0.8125rem;
  color: #94a3b8;
  text-align: center;
  padding: 0.75rem;
}
</style>

<!--
  Global styles below are intentional — PrimeVue teleports Select and DatePicker
  overlay panels to <body>, so scoped styles cannot reach them.
  Class names are prefixed with `qi-fp-` to avoid collisions with other components.
-->
<style>
/* ── Shared Select panel ─────────────────────────────────────────────── */
.qi-fp-sel-panel {
  border: 1px solid #e2e8f0 !important;
  border-radius: 0.5rem !important;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.1) !important;
  overflow: hidden !important;
  margin-top: 3px !important;
}

.qi-fp-sel-panel .p-select-list-container {
  padding: 0.25rem !important;
}

.qi-fp-sel-panel .p-select-option {
  padding: 0.35rem 0.625rem !important;
  font-size: 0.75rem !important;
  font-family: inherit !important;
  border-radius: 0.3rem !important;
  color: #334155 !important;
  transition: background 0.1s !important;
}

.qi-fp-sel-panel.qi-fp-sel-panel--center .p-select-option {
  text-align: center !important;
  justify-content: center !important;
}

.qi-fp-sel-panel .p-select-option:not(.p-select-option-selected):hover {
  background: #f1f5f9 !important;
  color: #1e293b !important;
}

.qi-fp-sel-panel .p-select-option.p-select-option-selected {
  background: var(--crm-accent-light) !important;
  color: #4338ca !important;
  font-weight: 600 !important;
}

.qi-fp-sel-panel .p-select-option.p-focus:not(.p-select-option-selected) {
  background: #f1f5f9 !important;
}

/* The DatePicker calendar panel uses the shared global `.crm-cal-panel`
   styling (see src/style.css), so the follow-up calendar and inline date
   edits render identically. */
</style>
