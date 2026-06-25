<script setup>
import { ref, computed, watch } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'

const props = defineProps({
  type: { type: String, required: true },
  record: { type: Object, required: true },
  preselectedPhone: { type: String, default: null },
})

const emit = defineEmits(['close', 'send'])

const message = ref('')
const subject = ref('')
const selectedTemplate = ref(null)
const sent = ref(false)
const charLimit = { whatsapp: 1000, sms: 160, email: 0, call: 0 }
const charCount = computed(() => message.value.length)

function handleSend() {
  const phone = resolvePhone()
  const text = message.value

  if (props.type === 'whatsapp') {
    const number = stripToDigits(phone).replace(/^\+/, '')
    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    )
  } else if (props.type === 'sms') {
    const number = stripToDigits(phone)
    window.location.href = `sms:${number}?body=${encodeURIComponent(text)}`
  }

  emit('send', { type: props.type, message: text, subject: subject.value, phone })
  sent.value = true
  setTimeout(() => {
    sent.value = false
    emit('close')
  }, 1500)
}

const meta = {
  whatsapp: {
    label: 'WhatsApp',
    iconBg: '#dcfce7',
    iconColor: '#16a34a',
    btnColor: '#516f90',
    btnText: 'Send WhatsApp',
    icon: 'pi pi-whatsapp',
    hasPhone: true,
    hasTemplate: true,
    hasTextarea: true,
    hasSubject: false,
    hasToolbar: true,
    placeholder: 'Type your WhatsApp message…',
  },
  email: {
    label: 'Send Email',
    iconBg: '#dbeafe',
    iconColor: 'var(--crm-accent)',
    btnColor: '#516f90',
    btnText: 'Send Email',
    icon: 'pi pi-envelope',
    hasPhone: false,
    hasTemplate: true,
    hasTextarea: true,
    hasSubject: true,
    hasToolbar: true,
    placeholder: 'Compose your email…',
  },
  call: {
    label: 'Call',
    iconBg: '#fef3c7',
    iconColor: '#f59e0b',
    btnColor: '#516f90',
    btnText: 'Start Call',
    icon: 'pi pi-phone',
    hasPhone: true,
    hasTemplate: false,
    hasTextarea: false,
    hasSubject: false,
    hasToolbar: false,
    placeholder: '',
  },
  sms: {
    label: 'Send Message',
    iconBg: '#cffafe',
    iconColor: '#06b6d4',
    btnColor: '#516f90',
    btnText: 'Send Message',
    icon: 'pi pi-send',
    hasPhone: true,
    hasTemplate: true,
    hasTextarea: true,
    hasSubject: false,
    hasToolbar: true,
    placeholder: 'Type your SMS message…',
  },
}

// Build phone options from record
function getPhones() {
  const p = props.record.phones || props.record.phone
  if (!p) return []
  return Array.isArray(p) ? p : [p]
}

const selectedPhone = ref(props.preselectedPhone ?? getPhones()[0] ?? null)
const phoneOptions = computed(() => getPhones())
const showPhoneSelector = computed(
  () => phoneOptions.value.length > 1 && !props.preselectedPhone
)

function resolvePhone() {
  return selectedPhone.value ?? ''
}

function stripToDigits(phone) {
  return String(phone).replace(/[^\d+]/g, '')
}

const templates = {
  whatsapp: [
    {
      label: 'Inquiry Template',
      value: "Hi, I'm interested in learning more about your services. Can we schedule a call?",
    },
    { label: 'Follow-up Template', value: "Thank you for your interest. I'd be happy to help." },
    {
      label: 'Reminder Template',
      value: "Quick reminder: Don't forget about our scheduled meeting.",
    },
  ],
  sms: [
    {
      label: 'Inquiry Template',
      value:
        'Hi! I wanted to follow up on our recent discussion. Are you available for a quick call?',
    },
    { label: 'Follow-up Template', value: "Thank you for your time. I've sent you more details." },
    {
      label: 'Reminder Template',
      value: "Quick reminder: Don't forget about our scheduled meeting tomorrow.",
    },
  ],
  email: [
    { label: 'Inquiry Template', value: 'inquiry' },
    { label: 'Follow-up Template', value: 'followup' },
    { label: 'Proposal Template', value: 'proposal' },
  ],
}

function onTemplateSelect(val) {
  if (val && (props.type === 'whatsapp' || props.type === 'sms')) {
    message.value = val
  }
}

function openCreateTemplatePage() {
  // Navigate to template creation page
  window.open('/templates/create', '_blank')
}

watch(
  () => props.type,
  () => {
    message.value = ''
    subject.value = ''
    selectedTemplate.value = null
  }
)
</script>

<template>
  <div class="inline-action-panel">
    <div class="iap-inner">
      <!-- Header -->
      <div class="iap-header">
        <div class="iap-title">
          <div
            class="iap-title-icon"
            :style="{ background: meta[type].iconBg, color: meta[type].iconColor }"
          >
            <i :class="meta[type].icon" style="font-size: 12px" />
          </div>
          {{ meta[type].label }}
        </div>
        <Button icon="pi pi-times" text rounded size="small" @click="$emit('close')" />
      </div>

      <!-- Body -->
      <div class="iap-body">
        <!-- Email: From row -->
        <div v-if="type === 'email'" class="iap-field">
          <label>From</label>
          <div class="iap-from-row">
            <i class="pi pi-envelope" style="color: #64748b; flex-shrink: 0; font-size: 13px" />
            user@crm.io
          </div>
        </div>

        <!-- Phone number -->
        <div v-if="meta[type].hasPhone" class="iap-field">
          <label>Phone Number</label>
          <!-- Multiple phones with no specific one clicked: let user pick -->
          <Select
            v-if="showPhoneSelector"
            v-model="selectedPhone"
            :options="phoneOptions"
            placeholder="Select phone"
            filter
            filter-placeholder="Search…"
            size="small"
          />
          <!-- Single phone or clicked from a specific field: show as read-only -->
          <div v-else-if="selectedPhone" class="iap-phone-display">
            <i class="pi pi-phone" />
            {{ selectedPhone }}
          </div>
          <div v-else class="iap-phone-display iap-phone-empty">No phone on record</div>
        </div>

        <!-- Email To -->
        <div v-if="type === 'email'" class="iap-field">
          <label>To</label>
          <InputText :model-value="record.email || ''" readonly size="small" />
        </div>

        <!-- Template select -->
        <div v-if="meta[type].hasTemplate && type !== 'call'" class="iap-field">
          <label>Select Template</label>
          <div class="tpl-select-wrap">
            <Select
              v-model="selectedTemplate"
              :options="templates[type] || []"
              option-label="label"
              option-value="value"
              placeholder="Choose a template"
              filter
              filter-placeholder="Search…"
              size="small"
              class="tpl-select"
              @update:model-value="onTemplateSelect"
            />
            <button
              class="create-tpl-btn"
              title="Create new template"
              @click="openCreateTemplatePage"
            >
              <i class="pi pi-plus" />
            </button>
          </div>
        </div>

        <!-- Subject (email only) -->
        <div v-if="meta[type].hasSubject" class="iap-field">
          <label>Subject</label>
          <InputText v-model="subject" placeholder="Email subject…" size="small" />
        </div>

        <!-- Message with formatting toolbar -->
        <div v-if="meta[type].hasTextarea" class="iap-field">
          <label>Message</label>
          <div class="fmt-wrap">
            <div v-if="meta[type].hasToolbar" class="fmt-toolbar">
              <button type="button" class="fmt-btn" title="Bold"><b>B</b></button>
              <button type="button" class="fmt-btn" title="Italic"><i>I</i></button>
              <button type="button" class="fmt-btn" title="Strikethrough"><s>S</s></button>
              <span class="fmt-sep" />
              <button type="button" class="fmt-btn" title="Bullet list">
                <i class="pi pi-list" style="font-size: 11px" />
              </button>
            </div>
            <Textarea
              v-model="message"
              :placeholder="meta[type].placeholder"
              auto-resize
              rows="3"
            />
          </div>
          <div v-if="charLimit[type]" class="iap-char-hint">
            {{ charCount }}/{{ charLimit[type] }}
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="iap-footer">
        <div v-if="sent" class="iap-sent-confirm">
          <i class="pi pi-check-circle" /> Sent successfully
        </div>
        <template v-else>
          <Button label="Cancel" text severity="secondary" size="small" @click="$emit('close')" />
          <Button
            :label="meta[type].btnText"
            icon="pi pi-send"
            size="small"
            :style="{ background: meta[type].btnColor }"
            @click="handleSend"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.inline-action-panel {
  padding: 0;
}

.iap-inner {
  overflow: hidden;
}

.iap-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 14px;
  border-bottom: 1px solid #f1f5f9;
  background: #fafbff;
}

.iap-title {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 7px;
}

.iap-title-icon {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.iap-close {
  width: 28px;
  height: 28px;
  border: none;
  background: #f1f5f9;
  border-radius: 6px;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.15s;
}

.iap-close:hover {
  background: #e2e8f0;
  color: #334155;
}

.iap-body {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.iap-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.iap-field label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  letter-spacing: 0.1px;
}

.iap-select,
.iap-input {
  width: 100%;
  height: 34px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 0 10px;
  font-size: 13px;
  font-family: inherit;
  outline: none;
  background: #fafbfc;
  color: #1e293b;
}

.iap-select:focus,
.iap-input:focus {
  border-color: #93c5fd;
}

.iap-phone-display {
  height: 36px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  background: #f8fafc;
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.iap-phone-display i {
  font-size: 12px;
  color: #64748b;
  flex-shrink: 0;
}

.iap-phone-empty {
  color: #94a3b8;
  font-weight: 400;
}

.iap-from-row {
  height: 34px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  display: flex;
  align-items: center;
  padding: 0 10px;
  gap: 7px;
  background: #fafbfc;
  font-size: 13px;
  color: #1e293b;
}

/* Formatting wrapper */
.fmt-wrap {
  border: 1px solid #d1d5db;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.fmt-wrap:focus-within {
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.08);
}

.fmt-toolbar {
  display: flex;
  align-items: center;
  gap: 1px;
  padding: 5px 7px;
  border-bottom: 1px solid #e5e7eb;
  background: #f8fafc;
  flex-wrap: wrap;
}

.fmt-btn {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 5px;
  color: #64748b;
  cursor: pointer;
  font-size: 12px;
  font-family: inherit;
  line-height: 1;
  transition:
    background 0.12s,
    color 0.12s;
  flex-shrink: 0;
  padding: 0;
}

.fmt-btn b {
  font-size: 13px;
  font-weight: 900;
  pointer-events: none;
}
.fmt-btn i {
  font-size: 13px;
  font-style: italic;
  font-weight: 700;
  pointer-events: none;
}
.fmt-btn s {
  font-size: 12px;
  font-weight: 700;
  pointer-events: none;
}
.fmt-btn:hover {
  background: #eef2ff;
  color: #4338ca;
}

.fmt-sep {
  width: 1px;
  height: 16px;
  background: #e2e8f0;
  margin: 0 3px;
  flex-shrink: 0;
}

.fmt-wrap textarea {
  width: 100%;
  border: none;
  outline: none;
  padding: 8px 10px;
  font-size: 13px;
  font-family: inherit;
  resize: vertical;
  background: transparent;
  color: #1e293b;
  line-height: 1.5;
  display: block;
}

.iap-char-hint {
  font-size: 11px;
  color: #94a3b8;
  text-align: right;
}

.iap-footer {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: flex-end;
  padding: 10px 14px;
  border-top: 1px solid #f1f5f9;
  min-height: 48px;
}

.iap-sent-confirm {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #16a34a;
  width: 100%;
  justify-content: center;
}

.iap-cancel-btn {
  height: 34px;
  padding: 0 14px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  color: #64748b;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.iap-cancel-btn:hover {
  background: #f8fafc;
}

.iap-send-btn {
  height: 34px;
  padding: 0 16px;
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 7px;
  transition: opacity 0.15s;
}

.iap-send-btn:hover {
  opacity: 0.9;
}

/* ── PrimeVue Select overrides ── */
:deep(.p-select) {
  width: 100% !important;
  height: 36px !important;
  min-height: 36px !important;
  border: 1.5px solid #e2e8f0 !important;
  border-radius: 8px !important;
  background: #fafbfc !important;
  box-shadow: none !important;
  font-family: inherit !important;
  transition:
    border-color 0.15s,
    box-shadow 0.15s !important;
}

:deep(.p-select:hover) {
  border-color: #94a3b8 !important;
}

:deep(.p-select.p-focus),
:deep(.p-select:focus-within) {
  border-color: #6366f1 !important;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1) !important;
  background: #fff !important;
}

:deep(.p-select-label) {
  font-size: 13px !important;
  font-family: inherit !important;
  color: #1e293b !important;
  font-weight: 500 !important;
  padding: 0 10px !important;
  line-height: 34px !important;
}

:deep(.p-select-label.p-placeholder) {
  color: #94a3b8 !important;
  font-weight: 400 !important;
}

:deep(.p-select-dropdown) {
  width: 32px !important;
  color: #94a3b8 !important;
}

:deep(.p-select-overlay) {
  border-radius: 10px !important;
  border: 1px solid #e2e8f0 !important;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12) !important;
  font-family: inherit !important;
  overflow: hidden !important;
}

:deep(.p-select-list) {
  padding: 4px !important;
}

:deep(.p-select-option) {
  font-size: 13px !important;
  font-family: inherit !important;
  color: #1e293b !important;
  font-weight: 500 !important;
  padding: 8px 10px !important;
  border-radius: 6px !important;
  transition: background 0.12s !important;
}

:deep(.p-select-option:hover),
:deep(.p-select-option.p-focus) {
  background: #eef2ff !important;
  color: #4338ca !important;
}

:deep(.p-select-option.p-selected) {
  background: #eef2ff !important;
  color: #4338ca !important;
  font-weight: 600 !important;
}

/* InputText */
:deep(.p-inputtext) {
  width: 100% !important;
  height: 36px !important;
  border: 1.5px solid #e2e8f0 !important;
  border-radius: 8px !important;
  background: #fafbfc !important;
  font-size: 13px !important;
  font-family: inherit !important;
  color: #1e293b !important;
  font-weight: 500 !important;
  padding: 0 10px !important;
  box-shadow: none !important;
  transition:
    border-color 0.15s,
    box-shadow 0.15s !important;
}

:deep(.p-inputtext:focus) {
  border-color: #6366f1 !important;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1) !important;
  background: #fff !important;
}

/* Template select wrapper */
.tpl-select-wrap {
  display: flex;
  align-items: stretch;
  gap: 6px;
}

.tpl-select {
  flex: 1;
  min-width: 0;
}

.create-tpl-btn {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  background: #fafbfc;
  color: #6366f1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.12s,
    border-color 0.12s,
    color 0.12s;
}

.create-tpl-btn i {
  font-size: 12px;
}

.create-tpl-btn:hover {
  background: #eef2ff;
  border-color: #818cf8;
  color: #4338ca;
}
</style>
