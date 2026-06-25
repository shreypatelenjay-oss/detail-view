<script setup>
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

function goBack() {
  router.push(`/${route.params.module}/${route.params.id}`)
}
</script>

<template>
  <div class="ec-page">
    <button class="ec-back-btn" @click="goBack">
      <i class="pi pi-arrow-left" />
      Back
    </button>
  </div>
</template>

<style scoped>
.ec-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--crm-bg, #f1f5f9);
}

.ec-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 16px 20px;
  border: none;
  background: none;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 8px;
  transition:
    background 0.15s,
    color 0.15s;
}

.ec-back-btn:hover {
  background: #e2e8f0;
  color: #1e293b;
}
</style>
