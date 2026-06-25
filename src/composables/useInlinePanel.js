import { ref } from 'vue'

/**
 * Inline action panel selector — at most one of:
 * 'whatsapp' | 'email' | 'call' | 'sms' | null.
 * Tapping the same panel toggles it off.
 */
export function useInlinePanel() {
  const active = ref(null)
  function set(type) {
    active.value = active.value === type ? null : type
  }
  function close() {
    active.value = null
  }
  return { active, set, close }
}
