import { computed, onMounted, onUnmounted, ref } from 'vue'
import { formatDuration, parseDateTime } from '../utils/date.js'

/**
 * Live-ticking SLA countdown timers.
 *
 * Accepts a getter returning an array of `{ key, label, deadline }` (deadline is
 * anything `parseDateTime` understands) and returns computed timers that
 * recompute every second from a single shared interval. A timer with no
 * remaining time is flagged `expired`.
 *
 * The interval is paused while the tab is hidden to avoid background churn and
 * is cleaned up on unmount, so no timers leak when navigating between records.
 */
export function useSlaTimers(timersGetter) {
  const now = ref(Date.now())
  let intervalId = null

  function tick() {
    now.value = Date.now()
  }

  function start() {
    if (intervalId == null) {
      tick()
      intervalId = setInterval(tick, 1000)
    }
  }

  function stop() {
    if (intervalId != null) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  function onVisibilityChange() {
    if (document.hidden) stop()
    else start()
  }

  onMounted(() => {
    start()
    document.addEventListener('visibilitychange', onVisibilityChange)
  })

  onUnmounted(() => {
    stop()
    document.removeEventListener('visibilitychange', onVisibilityChange)
  })

  const timers = computed(() => {
    const list = timersGetter() || []
    return list
      .map((t) => {
        const deadline = parseDateTime(t.deadline)
        if (!deadline) return null
        const remainingMs = deadline.getTime() - now.value
        const expired = remainingMs <= 0
        return {
          key: t.key,
          label: t.label,
          deadline,
          remainingMs,
          expired,
          display: formatDuration(remainingMs),
        }
      })
      .filter(Boolean)
  })

  return { timers, now }
}
