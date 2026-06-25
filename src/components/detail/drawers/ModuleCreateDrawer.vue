<script setup>
import DrawerShell from './DrawerShell.vue'
import SearchableSelect from '../shared/SearchableSelect.vue'
import { computed, reactive, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  data: { type: Object, default: null },
})

const emit = defineEmits(['close', 'save'])

const title = computed(() => `Add ${props.data?.label ?? props.data?.module ?? 'Record'}`)

// ── Per-module field schemas ────────────────────────────────────────────────
const FIELD_SCHEMAS = {
  leads: [
    { key: 'firstName', label: 'First Name', type: 'text', placeholder: 'e.g. John' },
    { key: 'lastName', label: 'Last Name', type: 'text', placeholder: 'e.g. Doe' },
    { key: 'company', label: 'Company', type: 'text', placeholder: 'Company name' },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'name@example.com' },
    { key: 'phone', label: 'Phone', type: 'tel', placeholder: '+1 555 0100' },
    { key: 'leadSource', label: 'Lead Source', type: 'select', options: ['Web', 'Referral', 'Cold Call', 'Event', 'Partner'] },
    { key: 'status', label: 'Status', type: 'select', options: ['New', 'Contacted', 'Qualified', 'Lost'] },
    { key: 'estimatedValue', label: 'Estimated Value', type: 'number', placeholder: '0' },
  ],
  contacts: [
    { key: 'firstName', label: 'First Name', type: 'text', placeholder: 'e.g. Jane' },
    { key: 'lastName', label: 'Last Name', type: 'text', placeholder: 'e.g. Smith' },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'name@example.com' },
    { key: 'phone', label: 'Phone', type: 'tel', placeholder: '+1 555 0100' },
    { key: 'account', label: 'Account', type: 'text', placeholder: 'Linked account' },
    { key: 'title', label: 'Job Title', type: 'text', placeholder: 'e.g. CTO' },
    { key: 'department', label: 'Department', type: 'select', options: ['Sales', 'Engineering', 'Finance', 'Marketing', 'Operations'] },
  ],
  opportunities: [
    { key: 'name', label: 'Opportunity Name', type: 'text', placeholder: 'Deal name' },
    { key: 'account', label: 'Account', type: 'text', placeholder: 'Linked account' },
    { key: 'amount', label: 'Amount', type: 'number', placeholder: '0' },
    { key: 'stage', label: 'Stage', type: 'select', options: ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'] },
    { key: 'closeDate', label: 'Close Date', type: 'date' },
    { key: 'owner', label: 'Owner', type: 'text', placeholder: 'Assigned to' },
  ],
  accounts: [
    { key: 'name', label: 'Account Name', type: 'text', placeholder: 'Company name' },
    { key: 'industry', label: 'Industry', type: 'select', options: ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing'] },
    { key: 'website', label: 'Website', type: 'url', placeholder: 'https://example.com' },
    { key: 'phone', label: 'Phone', type: 'tel', placeholder: '+1 555 0100' },
    { key: 'employees', label: 'Employees', type: 'number', placeholder: '0' },
    { key: 'billingCity', label: 'Billing City', type: 'text', placeholder: 'City' },
  ],
  bugs: [
    { key: 'title', label: 'Title', type: 'text', placeholder: 'Short summary' },
    { key: 'severity', label: 'Severity', type: 'select', options: ['Critical', 'High', 'Medium', 'Low'] },
    { key: 'status', label: 'Status', type: 'select', options: ['Open', 'In Progress', 'Resolved', 'Closed'] },
    { key: 'assignedTo', label: 'Assigned To', type: 'text', placeholder: 'Owner' },
    { key: 'dueDate', label: 'Due Date', type: 'date' },
    { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Steps to reproduce…' },
  ],
  deals: [
    { key: 'name', label: 'Deal Name', type: 'text', placeholder: 'Deal name' },
    { key: 'account', label: 'Account', type: 'text', placeholder: 'Linked account' },
    { key: 'value', label: 'Value', type: 'number', placeholder: '0' },
    { key: 'stage', label: 'Stage', type: 'select', options: ['Open', 'Won', 'Lost'] },
    { key: 'closeDate', label: 'Close Date', type: 'date' },
  ],
  tasks: [
    { key: 'subject', label: 'Subject', type: 'text', placeholder: 'Task subject' },
    { key: 'dueDate', label: 'Due Date', type: 'date' },
    { key: 'priority', label: 'Priority', type: 'select', options: ['High', 'Medium', 'Low'] },
    { key: 'status', label: 'Status', type: 'select', options: ['Pending', 'In Progress', 'Completed'] },
    { key: 'assignedTo', label: 'Assigned To', type: 'text', placeholder: 'Owner' },
  ],
  meetings: [
    { key: 'title', label: 'Title', type: 'text', placeholder: 'Meeting title' },
    { key: 'location', label: 'Location', type: 'text', placeholder: 'Virtual / Office' },
    { key: 'startDate', label: 'Start Date', type: 'date' },
    { key: 'endDate', label: 'End Date', type: 'date' },
    { key: 'host', label: 'Host', type: 'text', placeholder: 'Organizer' },
  ],
  notes: [
    { key: 'title', label: 'Title', type: 'text', placeholder: 'Note title' },
    { key: 'relatedTo', label: 'Related To', type: 'text', placeholder: 'Linked record' },
    { key: 'content', label: 'Content', type: 'textarea', placeholder: 'Write a note…' },
  ],
  documents: [
    { key: 'name', label: 'Document Name', type: 'text', placeholder: 'File name' },
    { key: 'type', label: 'Type', type: 'select', options: ['PDF', 'Spreadsheet', 'Presentation', 'Contract', 'Other'] },
    { key: 'owner', label: 'Owner', type: 'text', placeholder: 'Uploaded by' },
    { key: 'uploadedDate', label: 'Uploaded Date', type: 'date' },
  ],
  files: [
    { key: 'name', label: 'File Name', type: 'text', placeholder: 'File name' },
    { key: 'type', label: 'Type', type: 'select', options: ['Image', 'Document', 'Archive', 'Video', 'Other'] },
    { key: 'size', label: 'Size', type: 'text', placeholder: 'e.g. 2.4 MB' },
    { key: 'owner', label: 'Owner', type: 'text', placeholder: 'Uploaded by' },
  ],
  invoices: [
    { key: 'invoiceNumber', label: 'Invoice Number', type: 'text', placeholder: 'INV-0001' },
    { key: 'account', label: 'Account', type: 'text', placeholder: 'Billed to' },
    { key: 'amount', label: 'Amount', type: 'number', placeholder: '0' },
    { key: 'dueDate', label: 'Due Date', type: 'date' },
    { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Sent', 'Paid', 'Overdue'] },
  ],
  quotes: [
    { key: 'quoteNumber', label: 'Quote Number', type: 'text', placeholder: 'QT-0001' },
    { key: 'account', label: 'Account', type: 'text', placeholder: 'Quote for' },
    { key: 'amount', label: 'Amount', type: 'number', placeholder: '0' },
    { key: 'validUntil', label: 'Valid Until', type: 'date' },
    { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Sent', 'Accepted', 'Declined'] },
  ],
}

const DEFAULT_FIELDS = [
  { key: 'name', label: 'Name', type: 'text', placeholder: 'Record name' },
  { key: 'owner', label: 'Owner', type: 'text', placeholder: 'Assigned to' },
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive', 'Archived'] },
  { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Add details…' },
]

const fields = computed(() => FIELD_SCHEMAS[props.data?.module] ?? DEFAULT_FIELDS)

// ── Form state (resets when the target module changes) ──────────────────────
const form = reactive({})

function resetForm() {
  for (const key of Object.keys(form)) delete form[key]
  for (const field of fields.value) form[field.key] = ''
}

watch(
  () => [props.data?.module, props.open],
  () => {
    if (props.open) resetForm()
  },
  { immediate: true }
)

function save() {
  emit('save', { module: props.data?.module, values: { ...form } })
  emit('close')
}
</script>

<template>
  <DrawerShell :open="open" :title="title" size="large" @close="$emit('close')">
    <form class="create-form" @submit.prevent="save">
      <div
        v-for="field in fields"
        :key="field.key"
        class="form-field"
        :class="{ 'form-field--full': field.type === 'textarea' }"
      >
        <label :for="`cf-${field.key}`" class="form-label">{{ field.label }}</label>

        <SearchableSelect
          v-if="field.type === 'select'"
          :id="`cf-${field.key}`"
          v-model="form[field.key]"
          :options="field.options"
          :placeholder="`Select ${field.label.toLowerCase()}…`"
          class="form-searchable-select"
        />

        <textarea
          v-else-if="field.type === 'textarea'"
          :id="`cf-${field.key}`"
          v-model="form[field.key]"
          class="form-control form-textarea"
          rows="4"
          :placeholder="field.placeholder"
        />

        <input
          v-else
          :id="`cf-${field.key}`"
          v-model="form[field.key]"
          :type="field.type"
          class="form-control"
          :placeholder="field.placeholder"
        />
      </div>
    </form>

    <template #footer>
      <div class="footer-row">
        <button class="btn-secondary" type="button" @click="$emit('close')">Cancel</button>
        <button class="btn-primary" type="button" @click="save">Save</button>
      </div>
    </template>
  </DrawerShell>
</template>

<style scoped>
.create-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 20px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.form-field--full {
  grid-column: 1 / -1;
}

.form-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #475569;
  letter-spacing: 0.2px;
}

.form-control {
  height: 36px;
  padding: 0 11px;
  border: 1px solid #d1d5db;
  border-radius: 7px;
  background: #fff;
  font-size: 0.8125rem;
  font-family: inherit;
  color: #0f172a;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.form-control::placeholder {
  color: #9ca3af;
}

.form-control:focus {
  outline: none;
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(147, 197, 253, 0.25);
}

.form-textarea {
  height: auto;
  padding: 9px 11px;
  resize: vertical;
  line-height: 1.5;
}

.form-searchable-select :deep(.ss-trigger) {
  border-color: #d1d5db;
  border-radius: 7px;
  height: 36px;
  font-size: 0.8125rem;
}

.form-searchable-select :deep(.ss-trigger--open) {
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(147, 197, 253, 0.25);
}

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
  padding: 8px 16px;
  background: var(--crm-accent);
  border: none;
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  color: white;
  font-weight: 500;
  cursor: pointer;
}

@media (max-width: 640px) {
  .create-form {
    grid-template-columns: 1fr;
  }
}
</style>
