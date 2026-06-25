<script setup>
import { ref } from 'vue'
import { useFocusTrap } from '../../../composables/useFocusTrap.js'
import InlineActionPanel from '../left-panel/InlineActionPanel.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  type: { type: String, default: null },
  record: { type: Object, default: null },
  phone: { type: String, default: null },
})

const emit = defineEmits(['close', 'send'])

const cardRef = ref(null)
const { handleKeydown } = useFocusTrap(
  cardRef,
  () => props.open,
  () => emit('close')
)
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open && type"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        @click.self="$emit('close')"
        @click.stop
        @keydown="handleKeydown"
      >
        <div ref="cardRef" class="modal-card">
          <InlineActionPanel
            :type="type"
            :record="record"
            :preselected-phone="phone"
            @close="$emit('close')"
            @send="$emit('send', $event)"
          />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-card {
  background: var(--crm-surface);
  border-radius: var(--crm-radius-lg);
  width: 100%;
  max-width: 480px;
  box-shadow: var(--crm-shadow-lg);
  overflow: hidden;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
