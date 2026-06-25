<script setup>
import { ref } from 'vue'

const emit = defineEmits(['submit', 'cancel'])

const text = ref('')

function submit() {
  if (!text.value.trim()) return
  emit('submit', { text: text.value.trim() })
  text.value = ''
}
</script>

<template>
  <div class="composer">
    <label for="comment-input" class="sr-only">Write a comment</label>
    <textarea
      id="comment-input"
      v-model="text"
      class="composer-input"
      placeholder="Write a comment… Use @ to mention someone"
      rows="3"
      aria-describedby="comment-hint"
      @keydown.ctrl.enter="submit"
    />
    <span id="comment-hint" class="sr-only">Press Ctrl+Enter to submit</span>
    <div class="composer-footer">
      <button class="composer-emoji" title="Emoji">
        <i class="pi pi-face-smile" />
      </button>
      <div class="composer-actions">
        <button class="btn-cancel" @click="$emit('cancel')">Cancel</button>
        <button class="btn-submit" :disabled="!text.trim()" @click="submit">Add Comment</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.composer {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.composer-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  background: var(--crm-bg);
  color: var(--crm-text-primary);
  font-size: 13px;
  resize: vertical;
  outline: none;
  transition: border-color 0.15s;
}

.composer-input:focus {
  border-color: var(--crm-accent);
}

.composer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.composer-emoji {
  background: none;
  border: none;
  color: var(--crm-text-muted);
  font-size: 16px;
  padding: 2px;
}

.composer-emoji:hover {
  color: var(--crm-text-primary);
}

.composer-actions {
  display: flex;
  gap: 6px;
}

.btn-cancel {
  padding: 5px 10px;
  background: none;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  font-size: 12px;
  color: var(--crm-text-secondary);
}

.btn-submit {
  padding: 5px 12px;
  background: var(--crm-accent);
  border: none;
  border-radius: var(--crm-radius-sm);
  font-size: 12px;
  color: white;
  font-weight: 500;
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
