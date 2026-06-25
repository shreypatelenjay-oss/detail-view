<script setup>
import { computed } from 'vue'
import { usePermissions } from '../../../composables/usePermissions.js'

const props = defineProps({
  buttons: { type: Array, default: () => [] },
  active: { type: String, default: null },
  module: { type: String, default: '' },
})

defineEmits(['select'])

const { canAction } = usePermissions()
const visibleButtons = computed(() => props.buttons.filter((key) => canAction(props.module, key)))

// Shared action color — all buttons use the same palette built around #516F90.
const ACTION_COLOR = {
  circle: '#516F90',
  bg: '#eaeef2',
  ring: 'rgba(81,111,144,.18)',
  textActive: '#415973',
}

const buttonMeta = {
  whatsapp: { label: 'WhatsApp', icon: 'pi pi-whatsapp', color: ACTION_COLOR },
  email: { label: 'Email', icon: 'pi pi-envelope', color: ACTION_COLOR },
  call: { label: 'Call', icon: 'pi pi-phone', color: ACTION_COLOR },
  sms: { label: 'Message', icon: 'pi pi-send', color: ACTION_COLOR },
}
</script>

<template>
  <div v-if="visibleButtons.length" class="action-buttons">
    <button
      v-for="key in visibleButtons"
      :key="key"
      class="act-btn"
      :class="{ active: active === key }"
      :data-type="key"
      :aria-label="buttonMeta[key]?.label"
      :aria-pressed="active === key"
      @click="$emit('select', key)"
    >
      <div
        class="circle"
        :style="
          active === key
            ? {
                background: buttonMeta[key]?.color.bg,
                color: buttonMeta[key]?.color.circle,
                boxShadow: `0 0 0 3px ${buttonMeta[key]?.color.ring}`,
              }
            : {
                color: buttonMeta[key]?.color.circle,
              }
        "
      >
        <i :class="buttonMeta[key]?.icon" />
      </div>
      <span
        :style="
          active === key ? { color: buttonMeta[key]?.color.textActive, fontWeight: '700' } : {}
        "
      >
        {{ buttonMeta[key]?.label }}
      </span>
    </button>
  </div>
</template>

<style scoped>
.action-buttons {
  display: flex;
  justify-content: stretch;
  gap: 2px;
  padding: 0 16px 6px;
}

.act-btn {
  background: none;
  border: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
  flex: 1 1 0;
  min-width: 0;
  padding: 6px 4px;
  border-radius: 10px;
  cursor: pointer;
  position: relative;
}

.act-btn:hover:not(.active) {
  transform: translateY(-2px);
  background: rgba(0, 0, 0, 0.04);
}

.act-btn:active {
  transform: translateY(0);
}

.circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 14px;
  position: relative;
}

.act-btn:hover:not(.active) .circle {
  transform: scale(1.1);
  background: #eaeef2;
  color: #516f90;
  box-shadow: 0 4px 12px rgba(81, 111, 144, 0.15);
}

.act-btn.active .circle {
  transform: scale(1);
}

.act-btn span {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
  transition: color 0.18s;
}

.act-btn:hover:not(.active) span {
  color: #516f90;
  font-weight: 600;
}
</style>
