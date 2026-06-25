<script setup>
import { ref, computed } from 'vue'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'

const props = defineProps({
  type: { type: String, required: true },
})

const emit = defineEmits(['submit', 'cancel'])

const title = ref('')
const notes = ref('')
const duration = ref('')
const scheduledAt = ref(null)
const dueDate = ref(null)

const meta = {
  meeting: {
    label: 'Log Meeting',
    titlePlaceholder: 'Meeting title',
    hasTitle: true,
    hasDuration: true,
    hasScheduledAt: true,
    hasDueDate: false,
    icon: 'pi pi-calendar',
  },
  task: {
    label: 'Create Task',
    titlePlaceholder: 'Task description',
    hasTitle: true,
    hasDuration: false,
    hasScheduledAt: false,
    hasDueDate: true,
    icon: 'pi pi-check-circle',
  },
  comment: {
    label: 'Add Note',
    titlePlaceholder: '',
    hasTitle: false,
    hasDuration: false,
    hasScheduledAt: false,
    hasDueDate: false,
    icon: 'pi pi-comments',
  },
  call: {
    label: 'Log Call',
    titlePlaceholder: 'Call subject',
    hasTitle: true,
    hasDuration: true,
    hasScheduledAt: false,
    hasDueDate: false,
    icon: 'pi pi-phone',
  },
  email: {
    label: 'Log Email',
    titlePlaceholder: 'Email subject',
    hasTitle: true,
    hasDuration: false,
    hasScheduledAt: false,
    hasDueDate: false,
    icon: 'pi pi-envelope',
  },
}

const canSubmit = computed(() => {
  return !meta[props.type].hasTitle || title.value.trim() !== ''
})

function submit() {
  if (!canSubmit.value) return
  emit('submit', {
    type: props.type,
    title: meta[props.type].hasTitle ? title.value : `${props.type} activity`,
    description: notes.value,
    author: 'You',
    duration: duration.value || undefined,
    scheduledAt: scheduledAt.value?.toISOString() ?? undefined,
    dueDate: dueDate.value?.toISOString() ?? undefined,
  })
}
</script>

<template>
  <div class="qaf">
    <div class="qaf-fields">
      <InputText
        v-if="meta[type].hasTitle"
        v-model="title"
        :placeholder="meta[type].titlePlaceholder"
        size="small"
      />
      <DatePicker
        v-if="meta[type].hasScheduledAt"
        v-model="scheduledAt"
        show-time
        hour-format="12"
        date-format="M d, yy"
        placeholder="Meeting date & time"
        show-button-bar
        panel-class="crm-cal-panel"
        size="small"
      />
      <DatePicker
        v-if="meta[type].hasDueDate"
        v-model="dueDate"
        date-format="M d, yy"
        placeholder="Due date (optional)"
        show-button-bar
        panel-class="crm-cal-panel"
        size="small"
      />
      <Textarea v-model="notes" placeholder="Notes…" auto-resize rows="3" />
      <InputText
        v-if="meta[type].hasDuration"
        v-model="duration"
        placeholder="Duration (e.g. 15 min)"
        size="small"
      />
    </div>
    <div class="qaf-footer">
      <Button label="Cancel" text severity="secondary" size="small" @click="$emit('cancel')" />
      <Button
        :label="meta[type].label"
        :icon="meta[type].icon"
        size="small"
        :disabled="!canSubmit"
        @click="submit"
      />
    </div>
  </div>
</template>

<style scoped>
.qaf {
  padding: 12px 16px;
  background: var(--crm-bg);
  border-bottom: 1px solid var(--crm-border-light);
}

.qaf-fields {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

:deep(.p-inputtext),
:deep(.p-textarea),
:deep(.p-datepicker) {
  width: 100% !important;
  font-size: 13px !important;
}

.qaf-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
