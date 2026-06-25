<script setup>
/**
 * Embedded list of records from a related module, filtered by the parent
 * record id. Backed by `fetchFilteredRecords` (real filter + pagination at
 * the data layer, not the client) so it scales to production volumes.
 *
 * Boot-time injection: pass :prefetched-rows to skip the initial fetch.
 */
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { fetchModuleConfig, fetchFilteredRecords } from '../../../../services/recordService.js'
import { appModules } from '../../../../config/appModules.js'

const { t } = useI18n()

const props = defineProps({
  panel: { type: Object, required: true },
  record: { type: Object, required: true },
  prefetchedRows: { type: Array, default: null },
  prefetchedTotal: { type: Number, default: null },
})

defineEmits(['open-record', 'create-record'])

const desc = computed(() => props.panel.subPanel ?? {})
const moduleMeta = computed(() => appModules[desc.value.module] ?? null)
const headerLabel = computed(
  () => props.panel.title || moduleMeta.value?.pluralLabel || desc.value.module
)
const columns = computed(() => desc.value.columns ?? [])
const pageSize = computed(() => desc.value.pageSize ?? 10)

const isOpen = ref(props.panel.defaultOpen ?? true)
const rows = ref([])
const total = ref(0)
const page = ref(1)
const fieldDefs = ref({})
const loading = ref(false)
const error = ref(null)

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))
const rangeStart = computed(() => (total.value === 0 ? 0 : (page.value - 1) * pageSize.value + 1))
const rangeEnd = computed(() => Math.min(total.value, page.value * pageSize.value))

async function load() {
  const sub = desc.value
  if (!sub.module || !sub.parentField) {
    rows.value = []
    total.value = 0
    return
  }
  // Boot-prefetched rows skip the first fetch on page 1.
  if (page.value === 1 && props.prefetchedRows) {
    rows.value = props.prefetchedRows
    total.value = props.prefetchedTotal ?? props.prefetchedRows.length
    return
  }
  loading.value = true
  error.value = null
  try {
    if (!Object.keys(fieldDefs.value).length) {
      const config = await fetchModuleConfig(sub.module)
      fieldDefs.value = config.fields ?? {}
    }
    const res = await fetchFilteredRecords(sub.module, {
      field: sub.parentField,
      value: props.record.id,
      page: page.value,
      pageSize: pageSize.value,
    })
    rows.value = res.rows
    total.value = res.total
  } catch (err) {
    error.value = err.message
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

watch(
  () => [desc.value.module, desc.value.parentField, props.record.id],
  () => {
    page.value = 1
    fieldDefs.value = {}
    if (isOpen.value) load()
  },
  { immediate: true }
)

function toggle() {
  isOpen.value = !isOpen.value
  if (isOpen.value && rows.value.length === 0) load()
}

function nextPage() {
  if (page.value >= totalPages.value) return
  page.value += 1
  load()
}

function prevPage() {
  if (page.value <= 1) return
  page.value -= 1
  load()
}
</script>

<template>
  <section class="sub-panel">
    <header
      class="sub-panel-head"
      :class="{ collapsible: panel.collapsible }"
      @click="panel.collapsible && toggle()"
    >
      <i
        v-if="panel.collapsible"
        class="pi"
        :class="isOpen ? 'pi-chevron-down' : 'pi-chevron-right'"
      />
      <i
        v-if="moduleMeta?.icon"
        class="pi sub-panel-icon"
        :class="moduleMeta.icon"
        :style="{ color: moduleMeta.color }"
      />
      <span class="sub-panel-title">{{ headerLabel }}</span>
      <span class="sub-panel-count">{{ total }}</span>
      <button
        v-if="desc.allowCreate"
        type="button"
        class="sub-panel-action"
        @click.stop="
          $emit('create-record', {
            module: desc.module,
            parentField: desc.parentField,
            parentId: record.id,
          })
        "
      >
        <i class="pi pi-plus" /> {{ t('subPanel.add') }}
      </button>
    </header>

    <div v-if="isOpen" class="sub-panel-body">
      <div v-if="loading" class="sub-panel-state">{{ t('subPanel.loading') }}</div>
      <div v-else-if="error" class="sub-panel-state error">{{ error }}</div>
      <div v-else-if="rows.length === 0" class="sub-panel-state">
        {{ desc.emptyText || t('subPanel.empty') }}
      </div>

      <template v-else>
        <table class="sub-panel-table">
          <thead>
            <tr>
              <th v-for="col in columns" :key="col">{{ fieldDefs[col]?.label || col }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in rows"
              :key="row.id"
              class="sub-panel-row"
              @click="$emit('open-record', { module: desc.module, id: row.id })"
            >
              <td v-for="col in columns" :key="col">{{ row[col] ?? '—' }}</td>
            </tr>
          </tbody>
        </table>

        <footer v-if="total > pageSize" class="sub-panel-foot">
          <span>{{ t('subPanel.rangeOfTotal', { start: rangeStart, end: rangeEnd, total }) }}</span>
          <div class="sub-panel-pager">
            <button class="pager-btn" :disabled="page <= 1" @click="prevPage">
              <i class="pi pi-chevron-left" />
            </button>
            <span class="pager-page">{{ page }} / {{ totalPages }}</span>
            <button class="pager-btn" :disabled="page >= totalPages" @click="nextPage">
              <i class="pi pi-chevron-right" />
            </button>
          </div>
        </footer>
      </template>
    </div>
  </section>
</template>

<style scoped>
.sub-panel {
  background: var(--crm-surface);
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius);
  overflow: hidden;
}
.sub-panel-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--crm-border);
  font-weight: 600;
  font-size: 14px;
  color: #1e293b;
}
.sub-panel-head.collapsible {
  cursor: pointer;
  user-select: none;
}
.sub-panel-icon {
  font-size: 14px;
}
.sub-panel-title {
  flex: 0 0 auto;
}
.sub-panel-count {
  background: #f1f5f9;
  color: #475569;
  border-radius: 999px;
  padding: 1px 8px;
  font-size: 12px;
  font-weight: 600;
}
.sub-panel-action {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.sub-panel-action:hover {
  background: #f8fafc;
}
.sub-panel-body {
  padding: 0;
}
.sub-panel-state {
  padding: 16px;
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
}
.sub-panel-state.error {
  color: #dc2626;
}
.sub-panel-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.sub-panel-table th,
.sub-panel-table td {
  text-align: left;
  padding: 8px 14px;
  border-bottom: 1px solid #f1f5f9;
}
.sub-panel-table th {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 12px;
}
.sub-panel-row {
  cursor: pointer;
}
.sub-panel-row:hover {
  background: #f8fafc;
}
.sub-panel-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  border-top: 1px solid #f1f5f9;
  font-size: 12px;
  color: #64748b;
}
.sub-panel-pager {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pager-btn {
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #334155;
  border-radius: 6px;
  padding: 2px 6px;
  cursor: pointer;
}
.pager-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.pager-page {
  font-weight: 600;
  color: #334155;
}
</style>
