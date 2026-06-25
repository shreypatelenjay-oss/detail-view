<script setup>
import { computed, ref } from 'vue'
import DrawerShell from './DrawerShell.vue'
import SearchableSelect from '../shared/SearchableSelect.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  data: { type: Object, default: null },
})

defineEmits(['close', 'confirm'])

const now = ref(new Date())

const startTime = computed(() => (props.data?.startTime ? new Date(props.data.startTime) : null))

const formatTime = (date) => {
  if (!date) return '—'
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

const formatDate = (date) => {
  if (!date) return '—'
  return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

const durationMs = computed(() => {
  if (!startTime.value) return 0
  return now.value.getTime() - startTime.value.getTime()
})

const durationLabel = computed(() => {
  const ms = durationMs.value
  const totalSecs = Math.floor(ms / 1000)
  const h = Math.floor(totalSecs / 3600)
  const m = Math.floor((totalSecs % 3600) / 60)
  const s = totalSecs % 60
  if (h > 0) return `${h}h ${m}m ${s}s`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
})

const notes = defineModel('notes', { type: String, default: '' })
const visitType = ref('')
const outcome = ref('')
const followUp = ref('')
const attendees = ref('')
const location = ref('')
const mood = ref('')
</script>

<template>
  <DrawerShell :open="open" title="Check-Out Summary" size="large" @close="$emit('close')">
    <div class="checkout-body">

      <!-- Duration Block -->
      <div class="duration-card">
        <div class="duration-header">
          <i class="pi pi-clock" />
          <span class="duration-title">Visit Duration</span>
          <span class="duration-badge">{{ durationLabel }}</span>
        </div>
        <div class="duration-rows">
          <div class="duration-row">
            <div class="duration-row-icon start">
              <i class="pi pi-sign-in" />
            </div>
            <div class="duration-row-info">
              <span class="duration-row-label">Check-In</span>
              <span class="duration-row-time">{{ formatTime(startTime) }}</span>
              <span class="duration-row-date">{{ formatDate(startTime) }}</span>
            </div>
          </div>
          <div class="duration-connector">
            <div class="connector-line" />
            <span class="connector-label">{{ durationLabel }}</span>
          </div>
          <div class="duration-row">
            <div class="duration-row-icon end">
              <i class="pi pi-sign-out" />
            </div>
            <div class="duration-row-info">
              <span class="duration-row-label">Check-Out</span>
              <span class="duration-row-time">{{ formatTime(now) }}</span>
              <span class="duration-row-date">{{ formatDate(now) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Visit Details Section -->
      <div class="section-heading">Visit Details</div>

      <div class="fields-grid">
        <div class="checkout-field">
          <label class="field-label">Visit Type</label>
          <SearchableSelect
            v-model="visitType"
            :options="['In-Person Meeting', 'Site Visit', 'Product Demo', 'Support Visit', 'Follow-Up', 'Cold Call']"
            placeholder="Select type…"
          />
        </div>

        <div class="checkout-field">
          <label class="field-label">Outcome</label>
          <SearchableSelect
            v-model="outcome"
            :options="['Positive — Moving Forward', 'Neutral — Needs Follow-Up', 'Negative — Not Interested', 'Pending Decision', 'Closed Deal']"
            placeholder="Select outcome…"
          />
        </div>

        <div class="checkout-field">
          <label class="field-label">Location / Venue</label>
          <input
            v-model="location"
            class="checkout-input"
            placeholder="e.g. Client HQ, Floor 3"
          />
        </div>

        <div class="checkout-field">
          <label class="field-label">Attendees</label>
          <input
            v-model="attendees"
            class="checkout-input"
            placeholder="e.g. John, Sarah, Mike"
          />
        </div>

        <div class="checkout-field">
          <label class="field-label">Follow-Up Action</label>
          <input
            v-model="followUp"
            class="checkout-input"
            placeholder="e.g. Send proposal by Friday"
          />
        </div>

        <div class="checkout-field">
          <label class="field-label">Visit Sentiment</label>
          <div class="mood-row">
            <button
              v-for="m in ['😀', '🙂', '😐', '😕', '😟']"
              :key="m"
              class="mood-btn"
              :class="{ active: mood === m }"
              type="button"
              @click="mood = mood === m ? '' : m"
            >{{ m }}</button>
          </div>
        </div>
      </div>

      <!-- Notes Section -->
      <div class="section-heading">Visit Notes</div>
      <div class="checkout-field">
        <textarea
          v-model="notes"
          class="checkout-textarea"
          placeholder="Summarise what was discussed, decisions made, or next steps…"
          rows="5"
        />
      </div>

    </div>

    <template #footer>
      <div class="footer-row">
        <button class="btn-secondary" @click="$emit('close')">Cancel</button>
        <button class="btn-primary" @click="$emit('confirm')">
          <i class="pi pi-sign-out" /> Check Out
        </button>
      </div>
    </template>
  </DrawerShell>
</template>

<style scoped>
.checkout-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ── Duration Card ── */
.duration-card {
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius);
  overflow: hidden;
}

.duration-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: var(--crm-success-light);
  border-bottom: 1px solid var(--crm-border);
}

.duration-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--crm-success);
  flex: 1;
}

.duration-badge {
  font-size: 13px;
  font-weight: 700;
  color: var(--crm-success);
  background: white;
  border: 1px solid var(--crm-success);
  border-radius: 20px;
  padding: 2px 10px;
}

.duration-header .pi {
  font-size: 16px;
  color: var(--crm-success);
}

.duration-rows {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.duration-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.duration-row-icon {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 14px;
}

.duration-row-icon.start {
  background: #e6f4ea;
  color: #2e7d32;
}

.duration-row-icon.end {
  background: #fff3e0;
  color: #e65100;
}

.duration-row-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.duration-row-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--crm-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.duration-row-time {
  font-size: 18px;
  font-weight: 700;
  color: var(--crm-text);
  line-height: 1.2;
}

.duration-row-date {
  font-size: 12px;
  color: var(--crm-text-secondary);
}

.duration-connector {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0 6px 16px;
}

.connector-line {
  width: 2px;
  height: 24px;
  background: var(--crm-border);
  border-radius: 2px;
}

.connector-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--crm-text-secondary);
  background: var(--crm-bg-secondary, #f5f5f5);
  border: 1px solid var(--crm-border);
  border-radius: 10px;
  padding: 1px 8px;
}

/* ── Section Heading ── */
.section-heading {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--crm-text-secondary);
  padding-bottom: 4px;
  border-bottom: 1px solid var(--crm-border);
}

/* ── Fields Grid ── */
.fields-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.checkout-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--crm-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.checkout-select,
.checkout-input {
  padding: 8px 10px;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  outline: none;
  font-family: inherit;
  background: var(--crm-bg);
  color: var(--crm-text);
  transition: border-color 0.15s;
}

.checkout-select:focus,
.checkout-input:focus {
  border-color: var(--crm-accent);
}

.checkout-textarea {
  padding: 10px;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  resize: vertical;
  outline: none;
  font-family: inherit;
  background: var(--crm-bg);
  color: var(--crm-text);
  transition: border-color 0.15s;
}

.checkout-textarea:focus {
  border-color: var(--crm-accent);
}

/* ── Mood ── */
.mood-row {
  display: flex;
  gap: 6px;
}

.mood-btn {
  font-size: 22px;
  background: none;
  border: 2px solid transparent;
  border-radius: 8px;
  padding: 2px 4px;
  cursor: pointer;
  line-height: 1;
  transition: border-color 0.15s, transform 0.1s;
}

.mood-btn:hover {
  transform: scale(1.15);
}

.mood-btn.active {
  border-color: var(--crm-accent);
  background: var(--crm-accent-light, #eef4ff);
}

/* ── Footer ── */
.footer-row {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn-secondary {
  padding: 8px 16px;
  background: none;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  color: var(--crm-text-secondary);
  cursor: pointer;
}

.btn-primary {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  background: var(--crm-success);
  border: none;
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  color: white;
  font-weight: 500;
  cursor: pointer;
}
</style>
