<script setup>
import { ref } from 'vue'
import DrawerShell from './DrawerShell.vue'

defineProps({
  open: { type: Boolean, default: false },
  record: { type: Object, required: true },
})

const emit = defineEmits(['close', 'update-field'])

const urlInput = ref(null)

function handleFileChange(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    emit('update-field', 'avatar', ev.target.result)
    emit('close')
  }
  reader.readAsDataURL(file)
}

function applyUrl() {
  const url = urlInput.value?.value?.trim()
  if (!url) return
  emit('update-field', 'avatar', url)
  emit('close')
}
</script>

<template>
  <DrawerShell :open="open" title="Update Avatar" size="large" @close="$emit('close')">
    <div class="avatar-drawer">
      <div class="upload-zone" @click="$refs.fileInput.click()">
        <i class="pi pi-cloud-upload" />
        <p>Click to upload a photo</p>
        <span>JPG, PNG or WEBP · Max 5MB</span>
        <input ref="fileInput" type="file" accept="image/*" hidden @change="handleFileChange" />
      </div>

      <div class="drawer-divider">or</div>

      <div class="url-upload">
        <input ref="urlInput" class="url-input" placeholder="Paste image URL…" />
        <button class="url-btn" @click="applyUrl">Use URL</button>
      </div>
    </div>

    <template #footer>
      <button class="btn-secondary" @click="$emit('close')">Cancel</button>
    </template>
  </DrawerShell>
</template>

<style scoped>
.avatar-drawer {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.upload-zone {
  border: 2px dashed var(--crm-border);
  border-radius: var(--crm-radius-lg);
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background 0.15s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: var(--crm-text-secondary);
}

.upload-zone:hover {
  border-color: var(--crm-accent);
  background: var(--crm-accent-light);
}

.upload-zone .pi {
  font-size: 28px;
  color: var(--crm-accent);
}

.upload-zone p {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--crm-text-primary);
}

.upload-zone span {
  font-size: 12px;
  color: var(--crm-text-muted);
}

.drawer-divider {
  text-align: center;
  font-size: 12px;
  color: var(--crm-text-muted);
  position: relative;
}

.drawer-divider::before,
.drawer-divider::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 42%;
  height: 1px;
  background: var(--crm-border);
}

.drawer-divider::before {
  left: 0;
}
.drawer-divider::after {
  right: 0;
}

.url-upload {
  display: flex;
  gap: 8px;
}

.url-input {
  flex: 1;
  padding: 8px 10px;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  outline: none;
  background: var(--crm-bg);
}

.url-input:focus {
  border-color: var(--crm-accent);
}

.url-btn {
  padding: 8px 14px;
  background: var(--crm-accent);
  color: white;
  border: none;
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  font-weight: 500;
}

.btn-secondary {
  padding: 8px 16px;
  background: none;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  font-size: 13px;
  color: var(--crm-text-secondary);
}
</style>
