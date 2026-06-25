<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePermissions } from '../../../composables/usePermissions.js'
import HeaderSlaCluster from './HeaderSlaCluster.vue'

const { t } = useI18n()

const props = defineProps({
  moduleName: { type: String, required: true },
  moduleLabel: { type: String, required: true },
  pluralLabel: { type: String, required: true },
  pageTitle: { type: String, required: true },
  checkinActive: { type: Boolean, default: false },
  showCheckin: { type: Boolean, default: true },
  recordIndex: { type: Number, required: true },
  recordTotal: { type: Number, required: true },
  record: { type: Object, default: () => ({}) },
  slaConfig: { type: Object, default: null },
  hasStages: { type: Boolean, default: false },
})

const { canUpdate, canDelete, canCreate } = usePermissions()
const canEditRecord = computed(() => canUpdate(props.moduleName))
const canDuplicate = computed(() => canCreate(props.moduleName))
const canDeleteRec = computed(() => canDelete(props.moduleName))
const canCloseLost = computed(() => props.hasStages && canUpdate(props.moduleName))

const emit = defineEmits([
  'toggle-checkin',
  'open-drawer',
  'open-modal',
  'prev-record',
  'next-record',
  'edit-record',
  'duplicate-record',
])

const menuOpen = ref(false)

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function closeMenu() {
  menuOpen.value = false
}

function handleMenuAction(action) {
  closeMenu()
  if (action === 'changeLog') emit('open-drawer', 'changeLog')
  if (action === 'duplicate') emit('duplicate-record')
  if (action === 'closeLost') emit('open-modal', 'closeLost')
  if (action === 'deleteRecord') emit('open-modal', 'deleteConfirm')
  if (action === 'detailStudio') window.open(`/admin/studio/${props.moduleName}`, '_blank')
}
</script>

<template>
  <div class="detail-breadcrumb">
    <!-- Left: breadcrumb path -->
    <div class="bc-path">
      <RouterLink :to="`/${moduleName}`" class="bc-link">{{ pluralLabel }}</RouterLink>
      <span class="bc-sep">›</span>
      <span class="bc-cur">{{ pageTitle }}</span>
    </div>

    <!-- Center: SLA timers + status (compact, overflow-safe) -->
    <HeaderSlaCluster v-if="slaConfig" :record="record" :sla-config="slaConfig" />

    <!-- Right: actions -->
    <div class="bc-actions">
      <!-- Prev / Next navigation -->
      <div class="lead-nav-group">
        <button
          class="lead-nav-btn"
          :title="`${t('header.previousRecord')} (${recordIndex} / ${recordTotal})`"
          :disabled="recordIndex <= 1"
          @click="$emit('prev-record')"
        >
          <i class="pi pi-chevron-left"></i>
        </button>
        <span class="lead-nav-counter">{{ recordIndex }} / {{ recordTotal }}</span>
        <button
          class="lead-nav-btn"
          :title="`${t('header.nextRecord')} (${recordIndex} / ${recordTotal})`"
          :disabled="recordIndex >= recordTotal"
          @click="$emit('next-record')"
        >
          <i class="pi pi-chevron-right"></i>
        </button>
      </div>

      <!-- Edit Button -->
      <button
        v-if="canEditRecord"
        class="bc-btn"
        :title="t('header.edit')"
        @click="$emit('edit-record')"
      >
        <i class="pi pi-pencil"></i>
        <span>{{ t('header.edit') }}</span>
      </button>

      <!-- Check In / Out -->
      <button
        v-if="showCheckin"
        class="bc-btn"
        :class="{ 'checkin-active': checkinActive }"
        @click="$emit('toggle-checkin')"
      >
        <i class="pi pi-clock"></i>
        {{ checkinActive ? t('header.checkOut') : t('header.checkIn') }}
      </button>

      <!-- More menu -->
      <div v-click-outside="closeMenu" class="more-menu-wrap">
        <button
          class="bc-icon-btn"
          :class="{ 'menu-open': menuOpen }"
          :aria-label="t('header.moreOptions')"
          :aria-expanded="menuOpen"
          aria-haspopup="menu"
          @click="toggleMenu"
        >
          <i class="pi pi-ellipsis-h" aria-hidden="true"></i>
        </button>

        <div v-if="menuOpen" class="action-menu" role="menu" :aria-label="t('header.moreOptions')">
          <button class="action-menu-item" role="menuitem" @click="handleMenuAction('changeLog')">
            <i class="pi pi-history" aria-hidden="true"></i>
            <span>{{ t('header.viewChangeLog') }}</span>
          </button>
          <button
            v-if="canDuplicate"
            class="action-menu-item"
            role="menuitem"
            @click="handleMenuAction('duplicate')"
          >
            <i class="pi pi-copy" aria-hidden="true"></i>
            <span>{{ t('header.duplicate', { label: moduleLabel }) }}</span>
          </button>
          <button
            v-if="canCloseLost"
            class="action-menu-item"
            role="menuitem"
            @click="handleMenuAction('closeLost')"
          >
            <i class="pi pi-times-circle" aria-hidden="true"></i>
            <span>{{ t('header.closeLost') }}</span>
          </button>
          <div class="action-menu-divider" role="separator" />
          <button
            class="action-menu-item action-menu-item--studio"
            role="menuitem"
            @click="handleMenuAction('detailStudio')"
          >
            <i class="pi pi-sliders-h" aria-hidden="true"></i>
            <span>Detail Studio</span>
            <i class="pi pi-external-link action-menu-item__ext" aria-hidden="true"></i>
          </button>
          <div v-if="canDeleteRec" class="action-menu-divider" role="separator" />
          <button
            v-if="canDeleteRec"
            class="action-menu-item action-menu-item--danger"
            role="menuitem"
            @click="handleMenuAction('deleteRecord')"
          >
            <i class="pi pi-trash" aria-hidden="true"></i>
            <span>{{ t('header.delete', { label: moduleLabel }) }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-breadcrumb {
  min-height: 2.75rem;
  background: var(--crm-surface);
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: var(--sp-2) var(--sp-5);
  flex-shrink: 0;
  z-index: 6;
}

.bc-path {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  flex-wrap: wrap;
}

.bc-link {
  color: var(--crm-accent);
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-medium);
  cursor: pointer;
}

.bc-link:hover {
  text-decoration: underline;
}

.bc-sep {
  color: #94a3b8;
  margin: 0 var(--sp-1);
}

.bc-cur {
  color: #334155;
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-semi);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bc-actions {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  flex-shrink: 0;
  flex-wrap: wrap;
  justify-content: flex-end;
}

/* Prev/Next nav group */
.lead-nav-group {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-right: var(--sp-1);
}

.lead-nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.875rem;
  height: 1.875rem;
  border: 1.5px solid #e2e8f0;
  border-radius: 0.4375rem;
  background: var(--crm-surface);
  color: #64748b;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;
}

.lead-nav-btn:hover:not(:disabled) {
  background: #eef1f5;
  border-color: rgba(81, 111, 144, 0.35);
  color: #516f90;
}

.lead-nav-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.lead-nav-counter {
  font-size: var(--crm-text-xs);
  color: var(--crm-text-label);
  padding: 0 var(--sp-2);
  white-space: nowrap;
}

/* Breadcrumb buttons */
.bc-btn {
  height: 2.125rem;
  padding: 0 var(--sp-3);
  border-radius: 0.375rem;
  border: 1px solid #cbd5e1;
  background: var(--crm-surface);
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-semi);
  color: #516f90;
  transition: all 0.18s;
  cursor: pointer;
  box-shadow: var(--crm-shadow-sm);
  white-space: nowrap;
}

.bc-btn:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.bc-btn.checkin-active {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #92400e;
}

.bc-btn.checkin-active:hover {
  background: #fde68a;
}

/* More icon button */
.bc-icon-btn {
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.375rem;
  border: 1px solid #cbd5e1;
  background: var(--crm-surface);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;
  box-shadow: var(--crm-shadow-sm);
}

.bc-icon-btn:hover,
.bc-icon-btn.menu-open {
  background: #f8fafc;
  border-color: #94a3b8;
  color: #334155;
}

/* Dropdown menu */
.more-menu-wrap {
  position: relative;
}

.action-menu {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  min-width: 11.25rem;
  background: var(--crm-surface);
  border: 1px solid #e2e8f0;
  border-radius: var(--crm-radius-lg);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
  padding: var(--sp-2) 0;
  z-index: 110;
  animation: popIn 0.16s ease-out;
}

@keyframes popIn {
  from {
    opacity: 0;
    transform: scale(0.94) translateY(-4px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.action-menu-item {
  width: 100%;
  text-align: left;
  border: none;
  background: transparent;
  color: var(--crm-text-primary);
  padding: var(--sp-3) var(--sp-4);
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-medium);
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}

.action-menu-item i {
  width: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--crm-text-sm);
}

.action-menu-item:hover {
  background: #eef1f5;
  color: #516f90;
}

.action-menu-divider {
  height: 1px;
  background: #f1f5f9;
  margin: var(--sp-1) 0;
}

.action-menu-item--studio {
  color: var(--crm-accent);
}

.action-menu-item--studio:hover {
  background: var(--crm-accent-light);
  color: var(--crm-accent-hover);
}

.action-menu-item__ext {
  margin-left: auto;
  font-size: 10px;
  opacity: 0.55;
}

.action-menu-item--danger {
  color: #dc2626;
}

.action-menu-item--danger:hover {
  background: var(--crm-danger-light);
  color: #b91c1c;
}

/* ── Mobile adjustments ───────────────────────────────────────────────── */
@media (max-width: 767px) {
  .detail-breadcrumb {
    padding: var(--sp-2) var(--sp-3);
  }

  .bc-btn span {
    display: none;
  }

  .lead-nav-counter {
    display: none;
  }
}

@media (max-width: 480px) {
  .bc-actions {
    gap: var(--sp-1);
  }
}
</style>
