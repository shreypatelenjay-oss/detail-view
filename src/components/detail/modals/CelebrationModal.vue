<script setup>
import { ref } from 'vue'
import { useFocusTrap } from '../../../composables/useFocusTrap.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  stage: { type: Object, default: null },
})

const emit = defineEmits(['close'])

const cardRef = ref(null)
const { handleKeydown } = useFocusTrap(
  cardRef,
  () => props.open,
  () => emit('close')
)
</script>

<template>
  <Teleport to="body">
    <Transition name="cel">
      <div
        v-if="open"
        class="cel-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="celebration-title"
        @click.self="emit('close')"
        @keydown="handleKeydown"
      >
        <div ref="cardRef" class="cel-card">
          <div class="cel-icon" aria-hidden="true">
            <i class="pi pi-check" />
          </div>

          <p class="cel-eyebrow">Stage Complete</p>
          <h2 id="celebration-title" class="cel-title">{{ stage?.label || 'Well done!' }}</h2>
          <p class="cel-sub">
            This record has been moved to <strong>{{ stage?.label }}</strong
            >. Keep up the great work.
          </p>

          <button class="cel-btn" @click="emit('close')">Continue</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cel-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.cel-card {
  background: var(--crm-surface);
  border-radius: var(--crm-radius-lg);
  padding: 36px 28px 28px;
  width: 100%;
  max-width: 360px;
  text-align: center;
  box-shadow: var(--crm-shadow-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.cel-icon {
  width: 52px;
  height: 52px;
  border-radius: var(--crm-radius-full);
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #16a34a;
  font-size: 22px;
  margin-bottom: 4px;
}

.cel-eyebrow {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #16a34a;
}

.cel-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--crm-text-primary);
  letter-spacing: -0.3px;
}

.cel-sub {
  margin: 0;
  font-size: 13px;
  color: var(--crm-text-secondary);
  line-height: 1.55;
  padding: 0 4px;
}

.cel-btn {
  margin-top: 12px;
  width: 100%;
  padding: 10px;
  border-radius: var(--crm-radius-sm);
  border: none;
  background: var(--crm-accent);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: opacity 0.15s;
}

.cel-btn:hover {
  opacity: 0.88;
}

.cel-enter-active,
.cel-leave-active {
  transition: opacity 0.2s;
}
.cel-enter-from,
.cel-leave-to {
  opacity: 0;
}

.cel-enter-active .cel-card {
  animation: cardIn 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes cardIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
</style>
