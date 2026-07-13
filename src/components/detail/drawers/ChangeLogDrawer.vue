<script setup>
import { ref, computed, watch } from 'vue'
import DrawerShell from './DrawerShell.vue'

defineProps({
  open: { type: Boolean, default: false },
  record: { type: Object, required: true },
})

defineEmits(['close'])

// TODO: fetch real change log from API. `from: ''` => added (Create), `to: ''` => removed (Delete).
// Entries that share the same `by` + `at` represent one save and are grouped together in the timeline.
const mockLog = [
  // ── 09 Jun — Priya saves a stage move (3 fields at once) ──
  {
    field: 'Deal Stage',
    from: 'Negotiation',
    to: 'Closed Won',
    by: 'Priya Nair',
    at: '2026-06-09T10:55:00Z',
  },
  {
    field: 'Win Probability',
    from: '60%',
    to: '90%',
    by: 'Priya Nair',
    at: '2026-06-09T10:55:00Z',
  },
  {
    field: 'Closing Date',
    from: '26 Jun 2026',
    to: '15 Jun 2026',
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
  // ── 08 Jun — System reassignment + Karan edits ──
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
  // ── 05 Jun — Megha cleans up contact info (2 fields) ──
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
    by: 'Megha Shah',
    at: '2026-06-05T13:20:00Z',
  },
  { field: 'Tags', from: '', to: 'Enterprise', by: 'Karan Malhotra', at: '2026-06-03T17:05:00Z' },
  {
    field: 'Lead Source',
    from: 'Cold Call',
    to: 'Webinar',
    by: 'Priya Nair',
    at: '2026-06-01T12:00:00Z',
  },
  // ── 28 May — Megha rebrands the account (2 fields) ──
  {
    field: 'Company',
    from: 'Brightwave',
    to: 'Brightwave Technologies',
    by: 'Megha Shah',
    at: '2026-05-28T15:40:00Z',
  },
  { field: 'Tags', from: 'Trial', to: '', by: 'Megha Shah', at: '2026-05-28T15:40:00Z' },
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
  // ── 12 May — Priya updates financials (2 fields) ──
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
    by: 'Priya Nair',
    at: '2026-05-12T10:00:00Z',
  },
  { field: 'Region', from: '', to: 'North', by: 'Megha Shah', at: '2026-05-08T09:50:00Z' },
  { field: 'Country', from: 'India', to: '', by: 'System', at: '2026-05-05T13:35:00Z' },
]

// ── Change kind ────────────────────────────────────────────────────────────
function kindOf(entry) {
  if (!entry.from) return 'create'
  if (!entry.to) return 'delete'
  return 'update'
}

const KIND_LABEL = { create: 'Create', update: 'Update', delete: 'Delete' }
function kindLabel(entry) {
  return KIND_LABEL[kindOf(entry)]
}

// ── Filter: All / Update / Delete ──────────────────────────────────────────
const filter = ref('all')
const FILTERS = [
  { value: 'all', label: 'All changes' },
  { value: 'update', label: 'Updated' },
  { value: 'delete', label: 'Deleted' },
]

// ── Search + paging (over grouped cards) ───────────────────────────────────
const search = ref('')
const pageSize = ref(10)
const pageSizeOptions = [10, 25, 50, 100]
const page = ref(1)

const sortedLog = computed(() =>
  [...mockLog].sort((a, b) => new Date(b.at) - new Date(a.at))
)

// ── Filter → search → group by (by + at) ───────────────────────────────────
const allGroups = computed(() => {
  const q = search.value.trim().toLowerCase()
  const rows = sortedLog.value.filter((e) => {
    if (filter.value !== 'all' && kindOf(e) !== filter.value) return false
    if (q) {
      return (
        e.field.toLowerCase().includes(q) ||
        e.by.toLowerCase().includes(q) ||
        (e.from || '').toLowerCase().includes(q) ||
        (e.to || '').toLowerCase().includes(q)
      )
    }
    return true
  })

  const byKey = new Map()
  for (const e of rows) {
    const key = `${e.by}@@${e.at}`
    if (!byKey.has(key)) byKey.set(key, { by: e.by, at: e.at, entries: [] })
    byKey.get(key).entries.push(e)
  }
  return [...byKey.values()]
})

watch([search, filter, pageSize], () => {
  page.value = 1
})

const totalPages = computed(() => Math.max(1, Math.ceil(allGroups.value.length / pageSize.value)))
const pagedGroups = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return allGroups.value.slice(start, start + pageSize.value)
})
const rangeStart = computed(() =>
  allGroups.value.length ? (page.value - 1) * pageSize.value + 1 : 0
)
const rangeEnd = computed(() => Math.min(page.value * pageSize.value, allGroups.value.length))

const pageNumbers = computed(() => {
  const total = totalPages.value
  const max = 5
  if (total <= max) return Array.from({ length: total }, (_, i) => i + 1)
  let start = Math.max(1, page.value - 2)
  const end = Math.min(total, start + max - 1)
  start = Math.max(1, end - max + 1)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function goTo(p) {
  page.value = Math.min(Math.max(1, p), totalPages.value)
}

// ── Day buckets (over the current page's groups) ───────────────────────────
const timelineDays = computed(() => {
  const days = []
  let current = null
  for (const group of pagedGroups.value) {
    const dayKey = formatDay(group.at)
    if (!current || current.day !== dayKey) {
      current = { day: dayKey, groups: [] }
      days.push(current)
    }
    current.groups.push(group)
  }
  return days
})

// ── Formatting ───────────────────────────────────────────────────────────
function formatTime(iso) {
  const d = new Date(iso)
  let h = d.getHours()
  const min = String(d.getMinutes()).padStart(2, '0')
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return `${String(h).padStart(2, '0')}:${min} ${ampm}`
}

function formatDay(iso) {
  const d = new Date(iso)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${d.getFullYear()}`
}

function initials(name) {
  if (name === 'System') return 'SYS'
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}
</script>

<template>
  <DrawerShell :open="open" title="Change Logs" size="large" @close="$emit('close')">
    <!-- Toolbar: page size · filter · search -->
    <div class="cl-toolbar">
      <label class="cl-pagesize">
        <span>page</span>
        <select v-model.number="pageSize" class="cl-select" aria-label="Entries per page">
          <option v-for="n in pageSizeOptions" :key="n" :value="n">{{ n }}</option>
        </select>
        
      </label>

      <div class="cl-toolbar-right">
        <label class="cl-filter">
          <span class="cl-filter-label">Show</span>
          <select v-model="filter" class="cl-select" aria-label="Filter by change type">
            <option v-for="f in FILTERS" :key="f.value" :value="f.value">{{ f.label }}</option>
          </select>
        </label>

        <label class="cl-search">
          <i class="pi pi-search cl-search-icon" aria-hidden="true" />
          <input v-model="search" type="text" placeholder="Search changes…" aria-label="Search change logs" />
        </label>
      </div>
    </div>

    <!-- Timeline -->
    <div class="cl-scroll">
      <div v-if="timelineDays.length" class="cl-timeline">
        <template v-for="day in timelineDays" :key="day.day">
          <div class="cl-day">
            <span class="cl-day-chip">{{ day.day }}</span>
          </div>

          <div
            v-for="group in day.groups"
            :key="group.by + group.at"
            class="cl-group"
          >
            <div class="cl-rail">
              <span class="cl-avatar" :class="{ 'is-system': group.by === 'System' }">
                {{ initials(group.by) }}
              </span>
            </div>

            <div class="cl-card">
              <div class="cl-card-head">
                <div class="cl-who">
                  <span class="cl-name">{{ group.by }}</span>
                  <span class="cl-time">{{ formatTime(group.at) }}</span>
                </div>
                <span v-if="group.entries.length > 1" class="cl-count">
                  {{ group.entries.length }} changes
                </span>
              </div>

              <ul class="cl-diffs">
                <li
                  v-for="(entry, idx) in group.entries"
                  :key="idx"
                  class="cl-diff"
                  :class="'kind-' + kindOf(entry)"
                >
                  <span class="cl-pill">{{ kindLabel(entry) }}</span>
                  <span class="cl-field">{{ entry.field }}</span>
                  <span class="cl-tokens">
                    <template v-if="kindOf(entry) === 'create'">
                      <span class="cl-new">{{ entry.to }}</span>
                    </template>
                    <template v-else-if="kindOf(entry) === 'delete'">
                      <span class="cl-old">{{ entry.from }}</span>
                    </template>
                    <template v-else>
                      <span class="cl-old">{{ entry.from }}</span>
                      <i class="pi pi-arrow-right cl-arrow" aria-hidden="true" />
                      <span class="cl-new">{{ entry.to }}</span>
                    </template>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </template>
      </div>

      <div v-else class="cl-empty">
        {{ search || filter !== 'all' ? 'No changes match your filters.' : 'No change logs available.' }}
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="allGroups.length" class="cl-pagination">
      <span class="cl-range">
        Showing {{ rangeStart }} to {{ rangeEnd }} of {{ allGroups.length }} entries
      </span>
      <div class="cl-pager">
        <button class="pg-btn pg-edge" :disabled="page <= 1" @click="goTo(page - 1)">Previous</button>
        <button
          v-for="n in pageNumbers"
          :key="n"
          class="pg-btn pg-num"
          :class="{ active: n === page }"
          @click="goTo(n)"
        >{{ n }}</button>
        <button class="pg-btn pg-edge" :disabled="page >= totalPages" @click="goTo(page + 1)">Next</button>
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
  margin-bottom: 16px;
  flex-shrink: 0;
}

.cl-toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* Filter / page size / search */
.cl-filter,
.cl-pagesize,
.cl-search {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.8125rem;
  color: #64748b;
}
.cl-filter-label { white-space: nowrap; }

.cl-select {
  height: 30px;
  padding: 0 26px 0 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #fff
    url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="%23707880" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>')
    no-repeat right 8px center;
  font-size: 0.8125rem;
  color: #374151;
  font-family: inherit;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.cl-select:focus-visible {
  outline: none;
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(147, 197, 253, 0.25);
}

.cl-search {
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0 10px;
  height: 30px;
  background: #fff;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.cl-search:focus-within {
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(147, 197, 253, 0.25);
}
.cl-search-icon { font-size: 0.75rem; color: #9ca3af; }
.cl-search input {
  width: 170px;
  max-width: 44vw;
  border: none;
  outline: none;
  font-size: 0.8125rem;
  font-family: inherit;
  color: #111827;
  background: transparent;
}
.cl-search input::placeholder { color: #9ca3af; }

/* ── Scroll area ─────────────────────────────────────────────────────── */
.cl-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin: 0 -2px;
  padding: 0 2px;
}

/* ── Timeline ────────────────────────────────────────────────────────── */
.cl-day {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  justify-content: flex-start;
  padding: 6px 0 14px;
  background: linear-gradient(#fff 60%, rgba(255, 255, 255, 0));
}
.cl-day-chip {
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.4px;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  padding: 4px 12px;
}

.cl-group {
  position: relative;
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  column-gap: 14px;
  padding-bottom: 16px;
}

/* Vertical rail behind avatars */
.cl-rail {
  position: relative;
  display: flex;
  justify-content: center;
}
.cl-rail::before {
  content: '';
  position: absolute;
  top: -14px;
  bottom: -16px;
  left: 50%;
  width: 2px;
  transform: translateX(-50%);
  background: #e8ebf0;
}
.cl-group:last-child .cl-rail::before { bottom: auto; height: 34px; }

.cl-avatar {
  position: relative;
  z-index: 1;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.3px;
  color: var(--crm-accent);
  background: var(--crm-accent-light);
  box-shadow: 0 0 0 4px #fff;
}
.cl-avatar.is-system {
  color: #475569;
  background: #f1f5f9;
}

/* Group card */
.cl-card {
  background: #fff;
  border: 1px solid #e7e9ec;
  border-radius: 10px;
  box-shadow: var(--crm-shadow-sm);
  padding: 12px 14px;
  min-width: 0;
}
.cl-card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}
.cl-who { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.cl-name {
  font-size: 0.875rem;
  font-weight: 700;
  color: #1e293b;
}
.cl-time { font-size: 0.75rem; color: #94a3b8; white-space: nowrap; }
.cl-card-head .cl-count {
  font-size: 0.6875rem;
  font-weight: 600;
  color: #64748b;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 2px 8px;
  white-space: nowrap;
}

.cl-diffs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cl-diff {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.8125rem;
}

/* ── Kind pill ───────────────────────────────────────────────────────── */
.cl-pill {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  width: 54px;
  justify-content: center;
  padding: 2px 0;
  border-radius: 6px;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.3px;
  text-transform: uppercase;
}
.kind-create .cl-pill { background: var(--crm-success-light); color: #047857; }
.kind-update .cl-pill { background: var(--crm-warning-light); color: #b45309; }
.kind-delete .cl-pill { background: var(--crm-danger-light); color: #b91c1c; }

.cl-field {
  font-weight: 600;
  color: #334155;
  flex-shrink: 0;
}

/* ── Diff tokens (the signature element) ─────────────────────────────── */
.cl-tokens {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
  font-variant-numeric: tabular-nums;
}
.cl-old {
  color: #94a3b8;
  text-decoration: line-through;
  text-decoration-color: #cbd5e1;
  word-break: break-word;
}
.cl-arrow { font-size: 0.625rem; color: var(--crm-accent); flex-shrink: 0; }
.cl-new {
  font-weight: 700;
  color: #0f172a;
  word-break: break-word;
}
.kind-create .cl-new { color: #047857; }
.kind-delete .cl-old { color: #b91c1c; text-decoration-color: #fca5a5; }

/* ── Empty state ─────────────────────────────────────────────────────── */
.cl-empty {
  margin: auto;
  padding: 48px 20px;
  text-align: center;
  color: #94a3b8;
  font-size: 0.8125rem;
}

/* ── Pagination ──────────────────────────────────────────────────────── */
.cl-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  flex-shrink: 0;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #eef2f6;
}
.cl-range { font-size: 0.8125rem; color: #6b7280; white-space: nowrap; }
.cl-pager { display: flex; align-items: center; gap: 2px; }
.pg-btn {
  min-width: 32px;
  height: 30px;
  padding: 0 10px;
  border: none;
  background: transparent;
  border-radius: 5px;
  font-size: 0.8125rem;
  color: #6b7280;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.15s, color 0.15s;
}
.pg-btn:hover:not(:disabled):not(.active) { background: #f1f5f9; color: #1e293b; }
.pg-btn.active { background: var(--crm-accent); color: #fff; font-weight: 600; cursor: default; }
.pg-btn:disabled { color: #d1d5db; cursor: default; }
.pg-btn:focus-visible { outline: 2px solid var(--crm-accent); outline-offset: 1px; }

/* ── Responsive ──────────────────────────────────────────────────────── */
@media (max-width: 620px) {
  .cl-group { grid-template-columns: 32px minmax(0, 1fr); column-gap: 10px; }
  .cl-avatar { width: 30px; height: 30px; }
  .cl-diff { align-items: flex-start; }
  .cl-pagination { justify-content: center; }
}

@media (prefers-reduced-motion: reduce) {
  .cl-select, .cl-search, .pg-btn { transition: none; }
}
</style>
