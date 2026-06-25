<script setup>
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const { t } = useI18n()
</script>

<template>
  <div class="edit-placeholder">
    <div class="edit-placeholder-card">
      <i class="pi pi-pencil edit-placeholder-icon" />
      <h2>{{ t('record.comingSoon') }}</h2>
      <p>{{ t('record.comingSoonDesc') }}</p>
      <button class="edit-placeholder-back" @click="router.back()">
        <i class="pi pi-arrow-left" /> {{ t('record.back') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.edit-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: var(--crm-bg, #f8fafc);
}

.edit-placeholder-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 48px 40px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(15, 23, 42, 0.08);
  text-align: center;
}

.edit-placeholder-icon {
  font-size: 36px;
  color: #c7d2fe;
}

.edit-placeholder-card h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.edit-placeholder-card p {
  margin: 0;
  font-size: 14px;
  color: #94a3b8;
}

.edit-placeholder-back {
  margin-top: 8px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px;
  border-radius: 8px;
  border: 1.5px solid #e2e8f0;
  background: #fff;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.edit-placeholder-back:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}
</style>
