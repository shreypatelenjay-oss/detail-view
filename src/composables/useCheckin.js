import { ref } from 'vue'

/**
 * Check-in / check-out state for a record's active session.
 * Encapsulates `active` flag + start time + a `start()` and `stop()` API.
 */
export function useCheckin() {
  const active = ref(false)
  const startTime = ref(null)

  function start() {
    active.value = true
    startTime.value = new Date()
  }
  function stop() {
    active.value = false
    startTime.value = null
  }
  return { active, startTime, start, stop }
}
