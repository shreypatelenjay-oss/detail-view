<script setup>
import DrawerShell from './DrawerShell.vue'
import { computed, ref, watch } from 'vue'
import { fetchFilteredRecords } from '../../../services/recordService.js'
import { LIST_COLUMNS, COLUMN_LABELS } from '../../../config/listColumns.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  data: { type: Object, default: null },
})

const emit = defineEmits(['close', 'select', 'create'])

const title = computed(() => props.data?.label ?? props.data?.module ?? 'Records')

// ── Per-module column schemas (shared with the right-panel preview) ──────────
const DEFAULT_COLUMNS = ['id']

const columns = computed(() => LIST_COLUMNS[props.data?.module] ?? DEFAULT_COLUMNS)

// ── Search + pagination ──────────────────────────────────────────────────────
const search = ref('')
const pageSize = ref(10)
const page = ref(1)
const PAGE_SIZE_OPTIONS = [5, 10, 25, 50]

watch([search, pageSize], () => { page.value = 1 })

// ── Data fetching ────────────────────────────────────────────────────────────
const allRows = ref([])
const loading = ref(false)

watch(
  [() => props.data?.module, () => props.open],
  async ([module, isOpen]) => {
    search.value = ''
    page.value = 1
    if (!isOpen || !module) {
      allRows.value = []
      return
    }
    loading.value = true
    try {
      const result = await fetchFilteredRecords(module, { pageSize: 200 })
      allRows.value = result.rows
    } catch {
      allRows.value = []
    } finally {
      loading.value = false
    }
  }
)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return allRows.value
  return allRows.value.filter((row) =>
    Object.values(row).some((v) => v != null && !Array.isArray(v) && typeof v !== 'object' && String(v).toLowerCase().includes(q))
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paged = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
const rangeStart = computed(() => (filtered.value.length ? (page.value - 1) * pageSize.value + 1 : 0))
const rangeEnd = computed(() => Math.min(page.value * pageSize.value, filtered.value.length))

const pageNumbers = computed(() => {
  const total = totalPages.value
  const max = 5
  if (total <= max) return Array.from({ length: total }, (_, i) => i + 1)
  let start = Math.max(1, page.value - 2)
  const end = Math.min(total, start + max - 1)
  start = Math.max(1, end - max + 1)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function goTo(p) { page.value = Math.min(Math.max(1, p), totalPages.value) }

// ── Badge styling for status-like columns ───────────────────────────────────
const BADGE_COLS = new Set(['stage', 'severity', 'leadStatus', 'bugStatus', 'accountStatus'])
const BADGE_STYLE = {
  // lead statuses
  New: { bg: '#dbeafe', color: '#1e40af' }, Qualified: { bg: '#dcfce7', color: '#166534' },
  Unqualified: { bg: '#f1f5f9', color: '#475569' }, 'In Progress': { bg: '#fef9c3', color: '#854d0e' },
  // opportunity stages (stored as lowercase keys)
  prospecting: { bg: '#ede9fe', color: '#5b21b6' }, qualification: { bg: '#dbeafe', color: '#1e40af' },
  proposal: { bg: '#fef9c3', color: '#854d0e' }, negotiation: { bg: '#ffedd5', color: '#9a3412' },
  closed_won: { bg: '#dcfce7', color: '#166534' }, closed_lost: { bg: '#fee2e2', color: '#991b1b' },
  // bug statuses
  Open: { bg: '#dbeafe', color: '#1e40af' }, 'Code Review': { bg: '#ede9fe', color: '#5b21b6' },
  Resolved: { bg: '#dcfce7', color: '#166534' }, Closed: { bg: '#f1f5f9', color: '#475569' },
  // severities
  Critical: { bg: '#fee2e2', color: '#991b1b' }, Major: { bg: '#fee2e2', color: '#991b1b' },
  High: { bg: '#fee2e2', color: '#991b1b' }, Medium: { bg: '#fef9c3', color: '#854d0e' },
  Low: { bg: '#f1f5f9', color: '#475569' }, Minor: { bg: '#f1f5f9', color: '#475569' },
  // account statuses
  Active: { bg: '#dcfce7', color: '#166534' }, Expansion: { bg: '#ede9fe', color: '#5b21b6' },
  Loyal: { bg: '#dcfce7', color: '#166534' }, Churned: { bg: '#fee2e2', color: '#991b1b' },
}
function badgeStyle(col, val) {
  if (!BADGE_COLS.has(col)) return null
  return BADGE_STYLE[val] ?? { bg: '#f1f5f9', color: '#475569' }
}
</script>

<template>
  <DrawerShell :open="open" :title="title" size="large" @close="$emit('close')">
    <!-- Actions live in the drawer header (select hidden for create-only modules) -->
    <template #header-actions>
      <button
        v-if="!data?.createOnly"
        class="sel-link-btn"
        type="button"
        @click="emit('select', { module: data?.module, label: data?.label })"
      >
        Select
      </button>
      <button
        class="sel-link-btn"
        type="button"
        @click="emit('create', { module: data?.module, label: data?.label })"
      >
        Create
      </button>
    </template>

    <!-- Toolbar: page-size + search -->
    <div class="sel-toolbar">
      <label class="sel-pagesize">
        <span>Show</span>
        <select v-model.number="pageSize" class="sel-pagesize-select">
          <option v-for="n in PAGE_SIZE_OPTIONS" :key="n" :value="n">{{ n }}</option>
        </select>
        <span>entries</span>
      </label>

      <div class="sel-toolbar-right">
        <label class="sel-search">
          <i class="pi pi-search sel-search-icon" />
          <input
            v-model="search"
            type="text"
            class="sel-search-input"
            :placeholder="`Search ${data?.label ?? 'records'}…`"
            aria-label="Search records"
          />
        </label>
      </div>
    </div>

    <!-- Table -->
    <div class="sel-table-wrap">
      <div v-if="loading" class="td-empty">Loading…</div>
      <table v-else class="sel-table">
        <thead>
          <tr>
            <th v-for="col in columns" :key="col">{{ COLUMN_LABELS[col] ?? col }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in paged" :key="row.id">
            <td v-for="col in columns" :key="col" :class="{ 'td-meta': col.includes('Date') || col === 'date' }">
              <span
                v-if="badgeStyle(col, row[col])"
                class="badge"
                :style="{ backgroundColor: badgeStyle(col, row[col]).bg, color: badgeStyle(col, row[col]).color }"
              >{{ row[col] }}</span>
              <template v-else>{{ row[col] }}</template>
            </td>
          </tr>
          <tr v-if="!paged.length">
            <td :colspan="columns.length" class="td-empty">No matching records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="sel-pagination">
      <span class="sel-range">
        {{ filtered.length ? `Showing ${rangeStart} to ${rangeEnd} of ${filtered.length} entries` : 'No entries' }}
      </span>
      <div class="sel-pager">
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
/* ── Toolbar ──────────────────────────────────────────────────────────────── */
.sel-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
  flex-shrink: 0;
}

.sel-pagesize {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.8125rem;
  color: #64748b;
}

.sel-pagesize-select {
  height: 32px;
  padding: 0 24px 0 8px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background:
    #fff
    url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="%23707880" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>')
    no-repeat right 7px center;
  font-size: 0.8125rem;
  color: #374151;
  font-family: inherit;
  appearance: none;
  cursor: pointer;
}

.sel-toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sel-link-btn {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--crm-accent);
  background: transparent;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 600;
  font-family: inherit;
  color: var(--crm-accent);
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.15s,
    color 0.15s;
}
.sel-link-btn:hover {
  border-color: var(--crm-accent-hover);
  color: var(--crm-accent-hover);
}

.sel-search {
  display: flex;
  align-items: center;
  gap: 7px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0 10px;
  height: 32px;
  background: #fff;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.sel-search:focus-within {
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(147, 197, 253, 0.25);
}
.sel-search-icon { font-size: 0.75rem; color: #9ca3af; }
.sel-search-input {
  width: 220px;
  border: none;
  outline: none;
  font-size: 0.8125rem;
  font-family: inherit;
  color: #111827;
  background: transparent;
}
.sel-search-input::placeholder { color: #9ca3af; }

/* ── Table ────────────────────────────────────────────────────────────────── */
.sel-table-wrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 12px;
}

.sel-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: #334155;
}

.sel-table thead {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8fafc;
}

.sel-table th {
  padding: 10px 14px;
  text-align: left;
  font-size: 0.6875rem;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}

.sel-table td {
  padding: 9px 14px;
  color: #334155;
  border-bottom: 1px solid #eef2f6;
  vertical-align: middle;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 220px;
}

.sel-table tbody td:first-child {
  color: #0f172a;
  font-weight: 600;
}

.sel-table tbody tr:nth-child(even) td { background: #fcfdfe; }
.sel-table tbody tr:last-child td { border-bottom: none; }
.sel-table tbody tr:hover td { background: #f5f9ff; }

.td-meta { color: #94a3b8; font-size: 0.75rem; }

.td-empty {
  text-align: center;
  padding: 3rem 1rem;
  color: #94a3b8;
  white-space: normal;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1.4;
  white-space: nowrap;
}

/* ── Pagination ─────────────────────────────────────────────────────────────── */
.sel-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.sel-range {
  font-size: 0.8125rem;
  color: #6b7280;
  white-space: nowrap;
}

.sel-pager {
  display: flex;
  align-items: center;
  gap: 2px;
}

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
.pg-btn:hover:not(:disabled):not(.active) {
  background: #f1f5f9;
  color: #1e293b;
}
.pg-btn.active {
  background: var(--crm-accent);
  color: #fff;
  font-weight: 600;
  cursor: default;
}
.pg-btn:disabled { color: #d1d5db; cursor: default; }
</style>
