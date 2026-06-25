<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useI18n } from 'vue-i18n'
import { useRecordStore } from '../stores/recordStore.js'
import { ConflictError } from '../services/errors.js'
import DetailPage from '../components/detail/DetailPage.vue'
import DetailPageSkeleton from '../components/detail/DetailPageSkeleton.vue'

const route = useRoute()
const router = useRouter()
const store = useRecordStore()
const toast = useToast()
const { t } = useI18n()
const syncVersion = ref(0)

// ── Record loading ─────────────────────────────────────────────────────────
// Skip the fetch when the boot prefetch already hydrated the store for this
// exact module/id — avoids a redundant round-trip on first render.
watch(
  () => [route.params.module, route.params.id],
  ([module, id]) => {
    if (!module || !id) return
    if (store.isHydrated(module, id)) return
    store.loadRecord(module, id)
  },
  { immediate: true }
)

function retryCurrentRoute() {
  store.loadRecord(route.params.module, route.params.id)
}

// ── Navigation ─────────────────────────────────────────────────────────────
function prevRecord() {
  const id = store.siblingId('prev')
  if (id) router.push(`/${route.params.module}/${id}`)
}

function nextRecord() {
  const id = store.siblingId('next')
  if (id) router.push(`/${route.params.module}/${id}`)
}

// ── Save ───────────────────────────────────────────────────────────────────
async function handleRecordUpdate(updated, hint) {
  try {
    await store.saveRecord(updated)
    if (hint?.summary) {
      toast.add({
        severity: hint.severity ?? 'success',
        summary: hint.summary,
        detail: hint.detail,
        life: hint.life ?? 2500,
      })
    }
  } catch (err) {
    if (err instanceof ConflictError) {
      // 409 — someone else edited the record between our fetch and this save.
      // Store already populated conflictRecord; force a re-sync from server.
      syncVersion.value += 1
      toast.add({
        severity: 'warn',
        summary: t('record.conflictTitle'),
        detail: t('record.conflictDetail'),
        life: 6000,
      })
      return
    }
    syncVersion.value += 1
    toast.add({
      severity: 'error',
      summary: t('common.saveFailed'),
      detail: t('common.saveFailedDetail', {
        action: hint?.summary ?? '',
        reason: err.message,
      }),
      life: 5000,
    })
  }
}

// ── Edit / Duplicate ───────────────────────────────────────────────────────
function handleEditRecord() {
  router.push(`/${route.params.module}/${route.params.id}/edit`)
}

function handleDuplicateRecord() {
  router.push(`/${route.params.module}/${route.params.id}/edit?duplicate=true`)
}

// ── Delete ─────────────────────────────────────────────────────────────────
async function handleDelete() {
  try {
    const { nextId } = await store.removeCurrentRecord()
    if (!nextId) {
      router.push('/')
      return
    }
    router.push(`/${route.params.module}/${nextId}`)
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: t('common.deleteFailed'),
      detail: err.message,
      life: 4000,
    })
  }
}
</script>

<template>
  <!-- Skeleton loading -->
  <DetailPageSkeleton v-if="store.loading" />

  <!-- Error -->
  <div v-else-if="store.error" class="status-state status-state--error">
    <i class="pi pi-exclamation-circle status-icon" />
    <p>{{ store.error }}</p>
    <button class="retry-btn" @click="retryCurrentRoute">
      <i class="pi pi-refresh" /> {{ t('common.retry') }}
    </button>
  </div>

  <!-- Empty -->
  <div v-else-if="!store.moduleConfig || !store.currentRecord" class="status-state">
    <i class="pi pi-inbox status-icon" />
    <p>{{ t('record.noneFound') }}</p>
  </div>

  <!-- Conflict banner — shown above the form when a 409 was received -->
  <template v-else>
    <div v-if="store.conflictRecord" class="conflict-banner" role="alert">
      <i class="pi pi-exclamation-triangle" />
      <span>{{ t('record.conflictDetail') }}</span>
      <div class="conflict-actions">
        <button
          class="conflict-btn conflict-btn--accept"
          @click="store.resolveConflictAcceptServer()"
        >
          {{ t('record.conflictAcceptServer') }}
        </button>
        <button class="conflict-btn conflict-btn--keep" @click="store.resolveConflictKeepLocal()">
          {{ t('record.conflictKeepLocal') }}
        </button>
      </div>
    </div>

    <!-- Detail page -->
    <DetailPage
      :module-config="store.moduleConfig"
      :record="store.currentRecord"
      :sync-version="syncVersion"
      :record-index="store.currentIndex"
      :record-total="store.recordTotal"
      @prev-record="prevRecord"
      @next-record="nextRecord"
      @record-updated="handleRecordUpdate"
      @record-deleted="handleDelete"
      @edit-record="handleEditRecord"
      @duplicate-record="handleDuplicateRecord"
    />
  </template>
</template>

<style scoped>
.status-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  gap: 12px;
  color: var(--crm-text-label);
}

.status-state--error {
  color: #dc2626;
}

.status-state p {
  font-size: 15px;
  font-weight: 500;
  margin: 0;
}

.retry-btn {
  margin-top: 4px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border-radius: 8px;
  border: 1.5px solid #fca5a5;
  background: #fff;
  color: #dc2626;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.retry-btn:hover {
  background: #fef2f2;
}

/* ── Conflict banner ────────────────────────────────────────────────────── */
.conflict-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: #fffbeb;
  border-bottom: 2px solid #f59e0b;
  font-size: 13px;
  font-weight: 500;
  color: #92400e;
  flex-wrap: wrap;
}

.conflict-banner .pi {
  font-size: 16px;
  color: #f59e0b;
  flex-shrink: 0;
}

.conflict-actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.conflict-btn {
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  border: 1.5px solid transparent;
}

.conflict-btn--accept {
  background: #f59e0b;
  color: #fff;
  border-color: #f59e0b;
}

.conflict-btn--accept:hover {
  background: #d97706;
}

.conflict-btn--keep {
  background: #fff;
  color: #92400e;
  border-color: #fcd34d;
}

.conflict-btn--keep:hover {
  background: #fef3c7;
}
</style>
