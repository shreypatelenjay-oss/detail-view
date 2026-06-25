<script setup>
import { computed } from 'vue'

const props = defineProps({
  activities: { type: Array, default: () => [] },
  activeFilter: { type: String, default: 'All' },
})

const filterMap = {
  All: null,
  Calls: 'call',
  Emails: 'email',
  Meetings: 'meeting',
  Tasks: 'task',
  Notes: 'comment',
}

const filtered = computed(() => {
  const rule = filterMap[props.activeFilter]
  if (!rule) return props.activities
  if (Array.isArray(rule)) return props.activities.filter((a) => rule.includes(a.type))
  return props.activities.filter((a) => a.type === rule)
})

const typeMeta = {
  meeting: { label: 'Meeting', color: '#4338ca', bg: '#eef2ff', icon: 'pi pi-calendar' },
  task: { label: 'Task', color: '#047857', bg: '#ecfdf5', icon: 'pi pi-check-circle' },
  call: { label: 'Call', color: '#15803d', bg: '#dcfce7', icon: 'pi pi-phone' },
  email: { label: 'Email', color: 'var(--crm-accent)', bg: '#dbeafe', icon: 'pi pi-envelope' },
  comment: { label: 'Note', color: '#475569', bg: '#f1f5f9', icon: 'pi pi-comments' },
}

function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

const groupedActivities = computed(() => {
  const groups = {}
  filtered.value.forEach((act) => {
    if (!act.createdAt) return
    const d = new Date(act.createdAt)
    const dayLabel = d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
    if (!groups[dayLabel]) groups[dayLabel] = []
    groups[dayLabel].push(act)
  })
  return groups
})
</script>

<template>
  <div class="timeline-container">
    <div v-if="!filtered.length" class="timeline-empty">
      No activities yet. Use the buttons above to log one.
    </div>

    <div v-for="(acts, dayLabel) in groupedActivities" :key="dayLabel" class="timeline-day-group">
      <div class="timeline-day-label">{{ dayLabel }}</div>
      <div class="timeline">
        <div v-for="activity in acts" :key="activity.id" class="timeline-item">
          <div class="timeline-icon" :style="{ background: typeMeta[activity.type]?.bg }">
            <i
              :class="typeMeta[activity.type]?.icon"
              :style="{ color: typeMeta[activity.type]?.color, fontSize: '14px' }"
            ></i>
          </div>

          <div
            class="timeline-body"
            :style="{ borderLeft: `3px solid ${typeMeta[activity.type]?.bg}` }"
          >
            <div class="timeline-header">
              <span class="timeline-type" :style="{ color: typeMeta[activity.type]?.color }">
                {{ typeMeta[activity.type]?.label }}
              </span>
              <span class="timeline-time">{{ formatTime(activity.createdAt) }}</span>
            </div>
            <div class="timeline-title">{{ activity.title }}</div>
            <div v-if="activity.description" class="timeline-desc">{{ activity.description }}</div>
            <!-- Outcome / Author Pill -->
            <div
              v-if="activity.outcome"
              class="timeline-pill"
              :class="`pill-${activity.outcomeType || 'default'}`"
            >
              {{ activity.outcome }}
            </div>
            <div
              v-else-if="activity.author"
              class="timeline-pill pill-author"
              :style="{
                background: typeMeta[activity.type]?.bg,
                color: typeMeta[activity.type]?.color,
              }"
            >
              {{ activity.author }}<span v-if="activity.duration"> · {{ activity.duration }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.timeline-container {
  display: flex;
  flex-direction: column;
}

.timeline-day-group {
  margin-top: 24px;
}

.timeline-day-group:first-child {
  margin-top: 8px;
}

.timeline-day-label {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
  padding-left: 2px;
}

.timeline {
  display: flex;
  flex-direction: column;
}

.timeline-empty {
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
  padding: 32px 0;
}

.timeline-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 10px 0;
  position: relative;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: 15px;
  top: 40px;
  bottom: -10px;
  width: 1.5px;
  background: #eaecf2;
  z-index: 0;
}

.timeline-item:last-child::before {
  display: none;
}

.timeline-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  z-index: 1;
}

.timeline-body {
  flex: 1;
  background: #fff;
  border: 1px solid #eaecf2;
  border-radius: 12px;
  padding: 12px 14px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  min-width: 0;
}

.timeline-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 5px;
}

.timeline-type {
  font-size: clamp(10px, 1.4vw, 12px);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.timeline-time {
  font-size: clamp(11px, 1.3vw, 12px);
  color: #94a3b8;
  white-space: nowrap;
}

.timeline-title {
  font-size: clamp(12px, 1.8vw, 14px);
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 4px;
}

.timeline-desc {
  font-size: clamp(11px, 1.6vw, 13px);
  color: #64748b;
  line-height: 1.5;
}

.timeline-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: clamp(11px, 1.3vw, 12px);
  font-weight: 600;
  margin-top: 8px;
}

.pill-positive {
  background: #ecfdf5;
  color: #047857;
}
.pill-sent {
  background: #eef2ff;
  color: #4338ca;
}
.pill-completed {
  background: #faf5ff;
  color: #7e22ce;
}
.pill-done {
  background: #fff7ed;
  color: #c2410c;
}
.pill-internal {
  background: #ecfeff;
  color: #0e7490;
}
.pill-default {
  background: #f1f5f9;
  color: #475569;
}
</style>
