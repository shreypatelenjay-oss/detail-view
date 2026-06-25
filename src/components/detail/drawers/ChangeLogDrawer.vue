<script setup>
import { ref, computed, watch } from 'vue'
import DrawerShell from './DrawerShell.vue'

defineProps({
  open: { type: Boolean, default: false },
  record: { type: Object, required: true },
})

defineEmits(['close'])

// TODO: fetch real change log from API. `from: ''` => added, `to: ''` => removed.
const mockLog = [
  {
    field: 'Deal Stage',
    from: 'Negotiation',
    to: 'Closed Won',
    by: 'Priya Nair',
    at: '2026-06-09T10:55:00Z',
  },
  { field: 'Priority', from: '', to: 'High', by: 'Karan Malhotra', at: '2026-06-09T10:20:00Z' },
  {
    field: 'Next Follow-up',
    from: '12 Jun 2026',
    to: '15 Jun 2026',
    by: 'Priya Nair',
    at: '2026-06-09T09:48:00Z',
  },
  { field: 'Win Probability', from: '60%', to: '90%', by: 'System', at: '2026-06-09T09:05:00Z' },
  {
    field: 'Assigned To',
    from: 'Megha Shah',
    to: 'Arjun Rao',
    by: 'System',
    at: '2026-06-08T16:30:00Z',
  },
  {
    field: 'Website',
    from: '',
    to: 'https://brightwave.io',
    by: 'Karan Malhotra',
    at: '2026-06-08T14:12:00Z',
  },
  {
    field: 'Alternate Email',
    from: 'temp.contact@brightwave.io',
    to: '',
    by: 'Megha Shah',
    at: '2026-06-08T11:48:00Z',
  },
  {
    field: 'Email',
    from: 'info@brightwave.co',
    to: 'sales@brightwave.io',
    by: 'Megha Shah',
    at: '2026-06-05T13:20:00Z',
  },
  {
    field: 'Mobile',
    from: '+91 99887 00000',
    to: '+91 99887 65432',
    by: 'System',
    at: '2026-06-05T09:30:00Z',
  },
  { field: 'Tags', from: '', to: 'Enterprise', by: 'Karan Malhotra', at: '2026-06-03T17:05:00Z' },
  {
    field: 'Lead Source',
    from: 'Cold Call',
    to: 'Webinar',
    by: 'Priya Nair',
    at: '2026-06-01T12:00:00Z',
  },
  {
    field: 'Company',
    from: 'Brightwave',
    to: 'Brightwave Technologies',
    by: 'Megha Shah',
    at: '2026-05-28T15:40:00Z',
  },
  { field: 'Tags', from: 'Trial', to: '', by: 'System', at: '2026-05-28T15:10:00Z' },
  { field: 'Owner', from: '', to: 'Priya Nair', by: 'System', at: '2026-05-25T10:25:00Z' },
  {
    field: 'Industry',
    from: 'Retail',
    to: 'E-commerce',
    by: 'Priya Nair',
    at: '2026-05-25T09:15:00Z',
  },
  {
    field: 'Notes',
    from: '',
    to: 'Decision expected by Q3',
    by: 'Megha Shah',
    at: '2026-05-20T18:00:00Z',
  },
  { field: 'Lead Status', from: 'New', to: 'Qualified', by: 'System', at: '2026-05-18T11:30:00Z' },
  {
    field: 'Designation',
    from: 'Sales Lead',
    to: 'VP Sales',
    by: 'Karan Malhotra',
    at: '2026-05-15T14:45:00Z',
  },
  {
    field: 'Annual Revenue',
    from: '₹1,20,00,000',
    to: '₹1,80,00,000',
    by: 'Priya Nair',
    at: '2026-05-12T10:00:00Z',
  },
  {
    field: 'Deal Value',
    from: '₹3,50,000',
    to: '₹6,75,000',
    by: 'System',
    at: '2026-05-10T16:20:00Z',
  },
  { field: 'Region', from: '', to: 'North', by: 'Megha Shah', at: '2026-05-08T09:50:00Z' },
  { field: 'Country', from: 'India', to: '', by: 'System', at: '2026-05-05T13:35:00Z' },
]

// ── Change kind drives the message phrasing ──────────────────────────────
function kindOf(entry) {
  if (!entry.from) return 'added'
  if (!entry.to) return 'removed'
  return 'updated'
}

// Builds the sentence as styled tokens: value (bold), field (bold italic), text
function messageParts(entry) {
  const kind = kindOf(entry)
  if (kind === 'added') {
    return [
      { t: 'value', v: `"${entry.to}"` },
      { t: 'text', v: ' has been added in ' },
      { t: 'field', v: entry.field },
    ]
  }
  if (kind === 'removed') {
    return [
      { t: 'value', v: `"${entry.from}"` },
      { t: 'text', v: ' has been removed from ' },
      { t: 'field', v: entry.field },
    ]
  }
  return [
    { t: 'value', v: `"${entry.from}"` },
    { t: 'text', v: ' has been changed to ' },
    { t: 'value', v: `"${entry.to}"` },
    { t: 'text', v: ' in ' },
    { t: 'field', v: entry.field },
  ]
}

// ── Search + paging ──────────────────────────────────────────────────────
const search = ref('')
const pageSize = ref(10)
const pageSizeOptions = [10, 25, 50, 100]
const page = ref(1)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  let rows = mockLog
  if (q) {
    rows = rows.filter(
      (e) =>
        e.field.toLowerCase().includes(q) ||
        e.by.toLowerCase().includes(q) ||
        (e.from || '').toLowerCase().includes(q) ||
        (e.to || '').toLowerCase().includes(q)
    )
  }
  return [...rows].sort((a, b) => new Date(b.at) - new Date(a.at))
})

watch([search, pageSize], () => {
  page.value = 1
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const pagedLog = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
const rangeStart = computed(() =>
  filtered.value.length ? (page.value - 1) * pageSize.value + 1 : 0
)
const rangeEnd = computed(() => Math.min(page.value * pageSize.value, filtered.value.length))

// Windowed page numbers (cap visible buttons, like the legacy CRM)
const pageNumbers = computed(() => {
  const total = totalPages.value
  const max = 5
  if (total <= max) return Array.from({ length: total }, (_, i) => i + 1)
  let start = Math.max(1, page.value - 2)
  const end = Math.min(total, start + max - 1)
  start = Math.max(1, end - max + 1)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

// Exact DD/MM/YYYY hh:mm AM (matches the legacy Change Logs screen)
function formatDateTime(iso) {
  const d = new Date(iso)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  let h = d.getHours()
  const min = String(d.getMinutes()).padStart(2, '0')
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return `${dd}/${mm}/${yyyy} ${String(h).padStart(2, '0')}:${min} ${ampm}`
}

function goTo(p) {
  page.value = Math.min(Math.max(1, p), totalPages.value)
}
</script>

<template>
  <DrawerShell :open="open" title="Change Logs" size="large" @close="$emit('close')">
    <!-- Toolbar: Show N entries  /  Search -->
    <div class="cl-toolbar">
      <label class="cl-pagesize">
        <span>Show</span>
        <select v-model.number="pageSize" class="cl-select">
          <option v-for="n in pageSizeOptions" :key="n" :value="n">{{ n }}</option>
        </select>
        <span>entries</span>
      </label>

      <label class="cl-search">
        <span>Search:</span>
        <input v-model="search" type="text" aria-label="Search change logs" />
      </label>
    </div>

    <!-- Timeline -->
    <div class="cl-scroll">
      <div v-if="pagedLog.length" class="cl-timeline">
        <div v-for="(entry, i) in pagedLog" :key="entry.at + entry.field + i" class="cl-row">
          <div class="cl-rail"><span class="cl-dot" /></div>

          <div class="cl-person">
            <div class="cl-name">{{ entry.by }}</div>
            <div class="cl-datetime">{{ formatDateTime(entry.at) }}</div>
          </div>

          <div class="cl-msgcard">
            <span class="cl-message"
              ><template v-for="(p, idx) in messageParts(entry)" :key="idx"
                ><span :class="'cl-' + p.t">{{ p.v }}</span></template
              ></span
            >
          </div>
        </div>
      </div>

      <div v-else class="cl-empty">
        {{ search ? 'No matching change logs found.' : 'No change logs available.' }}
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="filtered.length" class="cl-pagination">
      <span class="cl-count"
        >Showing {{ rangeStart }} to {{ rangeEnd }} of {{ filtered.length }} entries</span
      >
      <div class="cl-pager">
        <button class="cl-edge" :disabled="page <= 1" @click="goTo(page - 1)">Previous</button>
        <button
          v-for="n in pageNumbers"
          :key="n"
          class="cl-num"
          :class="{ active: n === page }"
          @click="goTo(n)"
        >
          {{ n }}
        </button>
        <button class="cl-edge" :disabled="page >= totalPages" @click="goTo(page + 1)">Next</button>
      </div>
    </div>
  </DrawerShell>
</template>

<style scoped>
/* ── Toolbar ─────────────────────────────────────────────────────────── */
.cl-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.cl-pagesize,
.cl-search {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #555a60;
}

.cl-select {
  height: 30px;
  padding: 0 26px 0 9px;
  border: 1px solid #d4d8dd;
  border-radius: 4px;
  background: #fff
    url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="%23707880" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>')
    no-repeat right 8px center;
  font-size: 13px;
  color: #3a3f44;
  font-family: inherit;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.cl-search input {
  height: 30px;
  width: 200px;
  max-width: 46vw;
  padding: 0 10px;
  border: 1px solid #d4d8dd;
  border-radius: 4px;
  font-size: 13px;
  font-family: inherit;
  color: #3a3f44;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.cl-search input:focus {
  outline: none;
  border-color: #9cb7d8;
  box-shadow: 0 0 0 3px rgba(91, 155, 213, 0.18);
}

/* ── Scroll area ─────────────────────────────────────────────────────── */
.cl-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  margin: 0 -2px;
  padding: 2px;
}

.cl-timeline {
  display: flex;
  flex-direction: column;
}

/* ── Row: rail · person card · message card ──────────────────────────── */
.cl-row {
  position: relative;
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) minmax(0, 1.25fr);
  column-gap: 16px;
  align-items: center;
  padding: 9px 0;
}

/* Timeline rail (vertical spine + dot) */
.cl-rail {
  position: relative;
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cl-rail::before {
  content: '';
  position: absolute;
  left: 14px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #e3e6ea;
}

.cl-row:first-child .cl-rail::before {
  top: 50%;
}
.cl-row:last-child .cl-rail::before {
  bottom: 50%;
}

.cl-dot {
  position: relative;
  z-index: 1;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #5b9bd5;
  box-shadow: 0 0 0 3px #fff;
}

/* Curved connector from the spine into the person card */
.cl-row::after {
  content: '';
  position: absolute;
  left: 14px;
  top: calc(50% - 13px);
  width: 22px;
  height: 13px;
  border-left: 2px solid #e3e6ea;
  border-bottom: 2px solid #e3e6ea;
  border-bottom-left-radius: 12px;
  pointer-events: none;
}

/* Cards */
.cl-person,
.cl-msgcard {
  background: #fff;
  border: 1px solid #e7e9ec;
  border-radius: 8px;
  padding: 12px 15px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  min-width: 0;
}

.cl-name {
  font-size: 14px;
  font-weight: 700;
  color: #3a3f44;
  line-height: 1.3;
}

.cl-datetime {
  margin-top: 4px;
  font-size: 12px;
  color: #9aa0a6;
}

.cl-message {
  font-size: 13px;
  color: #5a6066;
  line-height: 1.55;
  word-break: break-word;
}

.cl-message .cl-value {
  font-weight: 700;
  color: #3a3f44;
}

.cl-message .cl-field {
  font-weight: 700;
  font-style: italic;
  color: #3a3f44;
}

/* ── Empty state ─────────────────────────────────────────────────────── */
.cl-empty {
  margin: auto;
  padding: 48px 20px;
  text-align: center;
  color: #9aa0a6;
  font-size: 13px;
}

/* ── Pagination ──────────────────────────────────────────────────────── */
.cl-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 14px;
}

.cl-count {
  font-size: 13px;
  color: #707880;
  white-space: nowrap;
}

.cl-pager {
  display: flex;
  align-items: center;
  gap: 2px;
}

.cl-pager button {
  min-width: 32px;
  height: 32px;
  padding: 0 12px;
  border: none;
  background: transparent;
  border-radius: 4px;
  font-size: 13px;
  color: #707880;
  cursor: pointer;
  font-family: inherit;
  transition:
    background 0.15s,
    color 0.15s;
}

.cl-pager button:hover:not(:disabled):not(.active) {
  background: #eef0f2;
  color: #3a3f44;
}

.cl-pager .cl-num.active {
  background: #e4e6e9;
  color: #2f343a;
  font-weight: 600;
  cursor: default;
}

.cl-pager .cl-edge {
  color: #707880;
}

.cl-pager button:disabled {
  color: #c2c7cc;
  cursor: default;
}

@media (max-width: 620px) {
  .cl-row {
    grid-template-columns: 28px minmax(0, 1fr);
    row-gap: 8px;
  }
  .cl-msgcard {
    grid-column: 2;
  }
  .cl-pagination {
    justify-content: center;
  }
}
</style>
  