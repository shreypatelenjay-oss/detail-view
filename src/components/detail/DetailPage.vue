<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useI18n } from 'vue-i18n'
import { cloneData } from '../../utils/clone.js'
import { resolveRecordTitle } from '../../utils/recordTitle.js'
import { postComment as servicePostComment } from '../../services/recordService.js'
import { useRelatedCounts } from '../../composables/useRelatedCounts.js'
import { useRelatedPreviews } from '../../composables/useRelatedPreviews.js'
import { useDrawerStack } from '../../composables/useDrawerStack.js'
import { useModalStack } from '../../composables/useModalStack.js'
import { useCheckin } from '../../composables/useCheckin.js'
import { useStageManager } from '../../composables/useStageManager.js'
import { useRecordComments } from '../../composables/useRecordComments.js'
import { usePermissions } from '../../composables/usePermissions.js'
import { useFieldMapping } from '../../composables/useFieldMapping.js'
import AppHeader from './layout/AppHeader.vue'
import DetailHeader from './layout/DetailHeader.vue'
import DetailSidebar from './layout/DetailSidebar.vue'
import LeftPanel from './left-panel/LeftPanel.vue'
import StageBar from './center-column/StageBar.vue'
import CenterColumn from './center-column/CenterColumn.vue'
import RightPanel from './right-panel/RightPanel.vue'
import AvatarDrawer from './drawers/AvatarDrawer.vue'
import ModuleCreateDrawer from './drawers/ModuleCreateDrawer.vue'
import ModuleSelectDrawer from './drawers/ModuleSelectDrawer.vue'
import ChangeLogDrawer from './drawers/ChangeLogDrawer.vue'
import CheckoutSummaryDrawer from './drawers/CheckoutSummaryDrawer.vue'
import HistoryDrawer from './drawers/HistoryDrawer.vue'
import StageFieldsModal from './modals/StageFieldsModal.vue'
import DeleteConfirmModal from './modals/DeleteConfirmModal.vue'
import CelebrationModal from './modals/CelebrationModal.vue'
import CloseLostModal from './modals/CloseLostModal.vue'
import ModuleSelectModal from './modals/ModuleSelectModal.vue'
import ActionModal from './modals/ActionModal.vue'
import ToastManager from './shared/ToastManager.vue'

// ── Template refs for scroll reset ────────────────────────────────────────
const leftPanelRef = ref(null)
const centerColumnRef = ref(null)
const rightPanelRef = ref(null)

const props = defineProps({
  moduleConfig: { type: Object, required: true },
  record: { type: Object, required: true },
  syncVersion: { type: Number, default: 0 },
  recordIndex: { type: Number, default: 1 },
  recordTotal: { type: Number, default: 1 },
})

const emit = defineEmits([
  'record-updated',
  'record-deleted',
  'prev-record',
  'next-record',
  'edit-record',
  'duplicate-record',
])

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { t } = useI18n()
const { resolveMapping } = useFieldMapping(() => props.moduleConfig)

// ── State ──────────────────────────────────────────────────────────────────
const record = ref(cloneData(props.record))
const activeTab = ref(props.moduleConfig.tabs?.[0]?.key ?? null)

function selectTab(tabKey) {
  activeTab.value = tabKey
}

const stages = useStageManager(
  () => props.moduleConfig.stages,
  () => record.value?.stage
)
const currentStage = stages.currentStage

const {
  comments,
  add: addCommentEntry,
  reset: resetComments,
} = useRecordComments(() => props.record)

const { open: drawerOpen, openDrawer, closeDrawer } = useDrawerStack()
const { open: modalOpen, openModal, closeModal } = useModalStack()
const checkin = useCheckin()
const perms = usePermissions()

const { counts: relatedCounts } = useRelatedCounts(
  () => props.moduleConfig.module,
  () => record.value?.id,
  () => props.moduleConfig.rightPanel?.relatedModules?.modules,
  () => !!props.moduleConfig.rightPanel?.relatedModules?.enabled
)

const { previews: relatedPreviews } = useRelatedPreviews(
  () => props.moduleConfig.module,
  () => record.value?.id,
  () => props.moduleConfig.rightPanel?.relatedModules?.modules,
  () => !!props.moduleConfig.rightPanel?.relatedModules?.enabled
)

// Emits an optimistic update for the parent view to persist.
// `hint` describes the user-visible action and is toasted by the view ONLY
// after the save resolves — so failures roll back without a misleading
// "Saved" message having flashed first.
function emitRecordUpdate(nextRecord = record.value, hint = null) {
  // Comments are persisted via their own endpoint (postComment).
  // Do not include them in the PATCH payload to avoid overwriting server-side
  // changes to the comments list during concurrent edits.
  emit('record-updated', cloneData(nextRecord), hint)
}

function syncLocalState(nextSourceRecord, { resetUi = false } = {}) {
  const nextRecord = cloneData(nextSourceRecord)
  resetComments(nextRecord.comments)
  delete nextRecord.comments
  record.value = nextRecord
  if (resetUi) {
    activeTab.value = props.moduleConfig.tabs?.[0]?.key ?? null
    checkin.stop()
    closeModal()
  }
}

// ── Reset local state when navigating to a different record ────────────────
watch(
  [() => props.moduleConfig.module, () => props.record, () => props.syncVersion],
  async ([nextModule, nextRecord, nextSyncVersion], [prevModule, prevRecord, prevSyncVersion]) => {
    const changedRecord = !prevRecord || nextRecord.id !== prevRecord.id
    const changedModule = !prevModule || nextModule !== prevModule
    const forcedResync = nextSyncVersion !== prevSyncVersion
    const shouldResetUi = changedRecord || changedModule || forcedResync

    // #7: if a check-in is running, open checkout before resetting so time is not lost
    if (checkin.active.value && shouldResetUi) {
      openDrawer('checkoutSummary', { startTime: checkin.startTime.value })
    }

    syncLocalState(nextRecord, { resetUi: shouldResetUi })
    if (!shouldResetUi) return
    await nextTick()
    leftPanelRef.value?.resetScroll()
    centerColumnRef.value?.resetScroll()
    rightPanelRef.value?.resetScroll()
  },
  { immediate: true }
)

// ── Computed ───────────────────────────────────────────────────────────────
const pageTitle = computed(() => resolveRecordTitle(record.value, props.moduleConfig))
const closedLost = computed(() => !!record.value.closedLost)

// The underlying field key(s) that make up the record title, so the left panel
// can offer inline name editing that writes back to the real fields (e.g.
// firstName + lastName) rather than the joined display string.
const titleFieldKeys = computed(() => {
  const c = props.moduleConfig
  if (Array.isArray(c.recordTitleFields) && c.recordTitleFields.length) return c.recordTitleFields
  if (c.recordLabelField) return [c.recordLabelField]
  return [c.leftPanel?.avatarField].filter(Boolean)
})

// ── Field updates ──────────────────────────────────────────────────────────
async function updateField(fieldKey, value) {
  if (JSON.stringify(record.value[fieldKey]) === JSON.stringify(value)) return
  const label = props.moduleConfig.fields?.[fieldKey]?.label ?? fieldKey

  // Mapping: editing a source field may auto-populate other fields from the
  // related record. When it does, batch them so there's a single save + toast.
  const { changes: mapped, mappedKeys } = await resolveMapping(fieldKey, value, record.value)
  if (mappedKeys.length) {
    const prevSnapshot = { [fieldKey]: record.value[fieldKey] }
    for (const k of mappedKeys) prevSnapshot[k] = record.value[k]

    record.value = {
      ...record.value,
      [fieldKey]: value,
      ...mapped,
      lastActivityDesc: `${label} updated`,
      lastContacted: new Date().toISOString(),
    }
    const mappedLabels = mappedKeys
      .map((k) => props.moduleConfig.fields?.[k]?.label ?? k)
      .join(', ')
    emitRecordUpdate(record.value, {
      summary: t('common.saved'),
      detail: t('record.autoFilled', { label, fields: mappedLabels }),
    })
    // Offer an undo that restores the pre-mapping values in one batch.
    toast.add({
      severity: 'info',
      group: 'undo',
      summary: t('record.autoFilled', { label, fields: mappedLabels }),
      detail: t('record.fieldsUpdated', { n: mappedKeys.length + 1 }),
      life: 6000,
      undo: () => updateFields({ ...prevSnapshot }),
    })
    return
  }

  record.value = {
    ...record.value,
    [fieldKey]: value,
    lastActivityDesc: `${label} updated`,
    lastContacted: new Date().toISOString(),
  }
  emitRecordUpdate(record.value, {
    summary: t('common.saved'),
    detail: t('record.fieldUpdated', { label }),
  })
}

// Batched save for bulk-edit: apply all changed keys in one update so the user
// sees a single toast and one optimistic persist.
function updateFields(changes) {
  const keys = Object.keys(changes || {})
  if (!keys.length) return
  record.value = {
    ...record.value,
    ...changes,
    lastActivityDesc: `${keys.length} fields updated`,
    lastContacted: new Date().toISOString(),
  }
  const detail =
    keys.length === 1
      ? t('record.fieldUpdated', { label: props.moduleConfig.fields?.[keys[0]]?.label ?? keys[0] })
      : t('record.fieldsUpdated', { n: keys.length })
  emitRecordUpdate(record.value, { summary: t('common.saved'), detail })
}

// Resolve QuickInsights field-name overrides from rightPanel config; otherwise
// the original Lead-shaped defaults apply.
function quickInsightsFields() {
  const cfg = props.moduleConfig.rightPanel?.quickInsights ?? {}
  return {
    followUp: cfg.followUpField ?? 'followUpDate',
    followUpType: cfg.followUpTypeField ?? 'followUpType',
    followUpTime: cfg.followUpTimeField ?? 'followUpTime',
    assigned: cfg.assignedField ?? 'assignedTo',
    lastContacted: cfg.lastContactedField ?? 'lastContacted',
    lastActivity: cfg.lastActivityField ?? 'lastActivityDesc',
  }
}

function updateFollowup({ type, date, time }) {
  const f = quickInsightsFields()
  record.value = {
    ...record.value,
    [f.followUpType]: type,
    [f.followUp]: date,
    [f.followUpTime]: time ?? '',
    [f.lastActivity]: 'Follow-up updated',
    [f.lastContacted]: new Date().toISOString(),
  }
  emitRecordUpdate(record.value, { summary: t('record.followupUpdated') })
}

function updateAssigned(assignedTo) {
  const f = quickInsightsFields()
  record.value = {
    ...record.value,
    [f.assigned]: assignedTo,
    [f.lastActivity]: `Assigned to ${assignedTo}`,
    [f.lastContacted]: new Date().toISOString(),
  }
  emitRecordUpdate(record.value, {
    summary: t('record.assigned'),
    detail: t('record.assignedTo', { name: assignedTo }),
  })
}

// ── Stage ──────────────────────────────────────────────────────────────────
function setStage(stageKey) {
  const stage = stages.requestStage(stageKey)
  if (!stage) return
  if (!perms.canStage(props.moduleConfig.module, stageKey)) {
    toast.add({
      severity: 'warn',
      summary: t('record.notAllowed'),
      detail: t('record.stagePermissionDenied'),
      life: 3500,
    })
    return
  }
  openModal('stageConfirm', { stage })
}

function confirmStage({ stageKey, changes = {} } = {}) {
  const staged = stages.applyStage(record.value, stageKey)
  const stage = stages.resolveStageItem(stageKey)
  record.value = {
    ...staged,
    ...changes,
    lastActivityDesc: `Stage moved to ${stage?.label ?? stageKey}`,
    lastContacted: new Date().toISOString(),
  }
  emitRecordUpdate(record.value, {
    summary: t('record.stageUpdated'),
    detail: t('record.movedTo', { stage: stage?.label ?? stageKey }),
  })
  closeModal()
  if (stage?.celebrate) {
    nextTick(() => openModal('celebration', { stage }))
  }
}

// ── Check-in ───────────────────────────────────────────────────────────────
function toggleCheckin() {
  if (checkin.active.value) {
    openDrawer('checkoutSummary', { startTime: checkin.startTime.value })
  } else {
    checkin.start()
  }
}

// Checkout-summary confirm: stop the running check-in, then close the drawer.
// (A method, not a multi-statement inline handler — keeps it parseable/formattable.)
function confirmCheckout() {
  checkin.stop()
  closeDrawer()
}

// ── Action button handler — email navigates to full compose page ───────────
function handleSetInlinePanel(action) {
  const type = action && typeof action === 'object' ? action.type : action
  const phone = action && typeof action === 'object' ? action.value : undefined
  if (type === 'email') {
    router.push(`/${route.params.module}/${route.params.id}/email`)
    return
  }
  openModal('action', { type, phone })
}

// ── Inline actions (WhatsApp / Call / SMS) ─────────────────────────────────
function handleSendAction({ type, message, subject, phone }) {
  const labelMap = { whatsapp: 'WhatsApp', email: 'Email', call: 'Call', sms: 'SMS' }
  addActivity({
    type,
    title:
      type === 'call'
        ? `Call to ${phone || 'contact'}`
        : `${labelMap[type] ?? type} sent${subject ? `: ${subject}` : ''}`,
    body: message || '',
    createdAt: new Date().toISOString(),
  })
}

// ── Comments ───────────────────────────────────────────────────────────────
async function addComment(comment) {
  // Optimistic: add to local list immediately so the UI is instant.
  addCommentEntry({ text: comment.text, author: comment.author })
  // Persist via a dedicated POST endpoint — NOT a PATCH on the whole record.
  try {
    await servicePostComment(props.moduleConfig.module, record.value.id, {
      text: comment.text,
      author: comment.author,
    })
    record.value = {
      ...record.value,
      lastActivityDesc: 'Comment added',
      lastContacted: new Date().toISOString(),
    }
    toast.add({ severity: 'success', summary: t('record.commentAdded'), life: 2000 })
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: t('common.saveFailed'),
      detail: err.message,
      life: 4000,
    })
  }
}

function addActivity(activity) {
  const nextActivity = {
    ...activity,
    id: activity.id ?? crypto.randomUUID(),
    createdAt: activity.createdAt ?? new Date().toISOString(),
  }
  const nextRecord = {
    ...record.value,
    activities: [nextActivity, ...(record.value.activities ?? [])],
    lastActivityDesc: nextActivity.title || 'Activity logged',
  }

  if (['call', 'email', 'meeting'].includes(nextActivity.type)) {
    nextRecord.lastContacted = nextActivity.createdAt
  }

  record.value = nextRecord
  emitRecordUpdate(nextRecord, {
    summary: t('record.activityLogged'),
    detail: nextActivity.title || t('record.newActivity'),
  })
}

// ── Close Lost ─────────────────────────────────────────────────────────────
function confirmCloseLost(lostReason) {
  const nextRecord = {
    ...stages.applyClosedLost(record.value, lostReason),
    lastActivityDesc: 'Marked as Closed Lost',
    lastContacted: new Date().toISOString(),
  }
  record.value = nextRecord
  emitRecordUpdate(record.value, {
    severity: 'warn',
    summary: t('record.closedLost'),
    detail: t('record.closedLostDetail', { label: props.moduleConfig.moduleLabel }),
  })
  closeModal()
}

// ── Drawers ────────────────────────────────────────────────────────────────

// ── Modals ─────────────────────────────────────────────────────────────────

function confirmDelete() {
  toast.add({
    severity: 'error',
    summary: t('record.deletedSummary'),
    detail: t('record.deleted', { label: props.moduleConfig.moduleLabel }),
    life: 3000,
  })
  closeModal()
  emit('record-deleted')
}
</script>

<template>
  <div class="detail-page">
    <AppHeader class="sticky-header" />

    <div class="detail-body-wrap">
      <DetailSidebar />

      <div class="detail-main">
        <DetailHeader
          class="sticky-breadcrumb"
          :module-name="moduleConfig.module"
          :module-label="moduleConfig.moduleLabel"
          :plural-label="moduleConfig.pluralLabel"
          :page-title="pageTitle"
          :checkin-active="checkin.active.value"
          :show-checkin="moduleConfig.leftPanel?.showCheckin"
          :record-index="recordIndex"
          :record-total="recordTotal"
          :record="record"
          :sla-config="moduleConfig.headerSla"
          :has-stages="!!moduleConfig.stages?.enabled"
          @toggle-checkin="toggleCheckin"
          @open-drawer="openDrawer"
          @open-modal="openModal"
          @edit-record="$emit('edit-record')"
          @duplicate-record="$emit('duplicate-record')"
          @prev-record="$emit('prev-record')"
          @next-record="$emit('next-record')"
        />

        <div class="detail-body">
          <LeftPanel
            ref="leftPanelRef"
            :config="moduleConfig.leftPanel"
            :fields="moduleConfig.fields"
            :record="record"
            :record-title="pageTitle"
            :title-fields="titleFieldKeys"
            :module-label="moduleConfig.moduleLabel"
            :module="moduleConfig.module"
            :comments="comments"
            @update-field="updateField"
            @update-fields="updateFields"
            @set-inline-panel="handleSetInlinePanel"
            @open-drawer="openDrawer"
            @add-comment="addComment"
          />

          <div id="main-content" class="main-content-area">
            <!-- Pipeline banner spanning the center + right columns (col 1 untouched) -->
            <div v-if="moduleConfig.stages?.enabled" class="stage-banner">
              <StageBar
                :stages="moduleConfig.stages.items"
                :current="currentStage"
                :closed-lost="closedLost"
                @select="setStage"
              />
            </div>

            <CenterColumn
              ref="centerColumnRef"
              :config="moduleConfig"
              :record="record"
              :active-tab="activeTab"
              @set-tab="selectTab"
              @update-field="updateField"
              @update-fields="updateFields"
              @add-activity="addActivity"
            />

            <RightPanel
              ref="rightPanelRef"
              :config="moduleConfig.rightPanel"
              :record="record"
              :related-counts="relatedCounts"
              :related-previews="relatedPreviews"
              :has-history="!!moduleConfig.historyTab"
              @open-drawer="openDrawer"
              @open-modal="openModal"
              @update-followup="updateFollowup"
              @update-assigned="updateAssigned"
              @open-history="openDrawer('history')"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Drawers -->
    <HistoryDrawer
      :open="drawerOpen.name === 'history'"
      :history-tab="moduleConfig.historyTab"
      :record="record"
      @close="closeDrawer"
      @add-activity="addActivity"
    />
    <AvatarDrawer
      :open="drawerOpen.name === 'avatar'"
      :record="record"
      @close="closeDrawer"
      @update-field="updateField"
    />
    <ModuleCreateDrawer
      :open="drawerOpen.name === 'moduleCreate'"
      :data="drawerOpen.data"
      @close="closeDrawer"
    />
    <ModuleSelectDrawer
      :open="drawerOpen.name === 'moduleSelect'"
      :data="drawerOpen.data"
      @close="closeDrawer"
      @select="openModal('moduleSelect', $event)"
      @create="openDrawer('moduleCreate', $event)"
    />
    <ChangeLogDrawer
      :open="drawerOpen.name === 'changeLog'"
      :record="record"
      @close="closeDrawer"
    />
    <CheckoutSummaryDrawer
      :open="drawerOpen.name === 'checkoutSummary'"
      :data="drawerOpen.data"
      @close="closeDrawer"
      @confirm="confirmCheckout"
    />

    <!-- Modals -->
    <StageFieldsModal
      :open="modalOpen.name === 'stageConfirm'"
      :stage="modalOpen.data?.stage"
      :field-defs="moduleConfig.fields"
      :stage-fields="modalOpen.data?.stage?.fields ?? []"
      :record="record"
      @confirm="confirmStage($event)"
      @cancel="closeModal"
    />
    <DeleteConfirmModal
      :open="modalOpen.name === 'deleteConfirm'"
      :module-label="moduleConfig.moduleLabel"
      @confirm="confirmDelete"
      @cancel="closeModal"
    />
    <CloseLostModal
      :open="modalOpen.name === 'closeLost'"
      :module-label="moduleConfig.moduleLabel"
      :syncs-status="Boolean(moduleConfig.stages?.statusField)"
      :lost-reasons="moduleConfig.stages?.lostReasons"
      @confirm="confirmCloseLost($event)"
      @cancel="closeModal"
    />
    <CelebrationModal
      :open="modalOpen.name === 'celebration'"
      :stage="modalOpen.data?.stage"
      @close="closeModal"
    />
    <ModuleSelectModal
      :open="modalOpen.name === 'moduleSelect'"
      :data="modalOpen.data"
      @close="closeModal"
    />
    <ActionModal
      :open="modalOpen.name === 'action'"
      :type="modalOpen.data?.type"
      :phone="modalOpen.data?.phone"
      :record="record"
      @close="closeModal"
      @send="handleSendAction"
    />

    <ToastManager />
  </div>
</template>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: var(--crm-bg);
}

.detail-body-wrap {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

.detail-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

/* ── CSS Grid: 3-column layout ────────────────────────────────────────── */
.detail-body {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(300px, 0.22fr) 1fr;
  grid-template-rows: 1fr;
  grid-template-areas: 'left main';
  overflow: hidden;
  min-height: 0;
  gap: 0;
}

.main-content-area {
  grid-area: main;
  display: grid;
  grid-template-columns: 1fr minmax(300px, 0.28fr);
  grid-template-rows: auto 1fr;
  grid-template-areas:
    'stage  stage'
    'center right';
  overflow: hidden;
  gap: 0;
  min-width: 0;
}

/* Pipeline banner spans both center + right columns (left panel untouched). */
.stage-banner {
  grid-area: stage;
  min-width: 0;
}

/* ── Tablet: 2 columns ────────────────────────────────────────────────── */
@media (min-width: 768px) and (max-width: 1199px) {
  .detail-body {
    grid-template-columns: minmax(260px, 0.28fr) 1fr;
    grid-template-areas: 'left main';
  }

  .main-content-area {
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    width: 100%;
  }
}

@media (max-width: 767px) {
  .detail-page {
    height: 100vh;
    overflow-y: auto;
    display: block;
  }
  .detail-body-wrap {
    height: auto;
    display: block;
    overflow: visible;
  }
  .detail-main {
    height: auto;
    display: block;
    overflow: visible;
  }
  .detail-body {
    display: flex;
    flex-direction: column;
    height: auto;
    overflow: visible;
  }
  /* Dissolve the center+right wrapper so its children (stage, tabs, right panel)
     become direct items of the mobile column and can be reordered. No visual
     side-effect: .main-content-area carries no background/padding of its own. */
  .main-content-area {
    display: contents;
  }
  /* Surface the pipeline stage directly under identity instead of burying it
     below the About/Comments blocks. */
  .stage-banner {
    order: -1;
    background: var(--crm-surface);
    border-bottom: 1px solid #eaecf2;
    padding: var(--sp-3) var(--sp-2) var(--sp-2);
  }

  .sticky-header {
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .sticky-breadcrumb {
    position: sticky;
    top: var(--crm-header-height);
    z-index: 90;
  }
}
</style>
