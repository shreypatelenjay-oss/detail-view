import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

/**
 * Tracks overflow state of a horizontally-scrollable strip and exposes helpers
 * to drive scroll affordances (edge fades + chevron buttons).
 *
 * Used by TabBar and StageBar so modules with many tabs / stages remain
 * discoverable instead of silently clipping at the right edge.
 *
 * Usage:
 *   const { scroller, canLeft, canRight, scrollBy, scrollIntoView } = useHorizontalScroll()
 *   <div ref="scroller" @scroll="..."> — wire scroller to the overflow element.
 *
 * @param {object}  [opts]
 * @param {number}  [opts.step] Fraction of the visible width to jump per click (0–1). Default 0.7.
 */
export function useHorizontalScroll({ step = 0.7 } = {}) {
  const scroller = ref(null)
  const canLeft = ref(false)
  const canRight = ref(false)

  // 1px tolerance avoids flicker from sub-pixel scroll widths.
  function update() {
    const el = scroller.value
    if (!el) return
    canLeft.value = el.scrollLeft > 1
    canRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
  }

  function scrollBy(dir) {
    const el = scroller.value
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * step, behavior: 'smooth' })
  }

  /** Bring a child element fully into the visible area (used for the active tab/stage). */
  function scrollIntoView(child) {
    if (!child || !scroller.value) return
    child.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' })
  }

  let ro = null
  onMounted(() => {
    nextTick(update)
    if (typeof ResizeObserver !== 'undefined' && scroller.value) {
      ro = new ResizeObserver(update)
      ro.observe(scroller.value)
    }
    window.addEventListener('resize', update)
  })
  onBeforeUnmount(() => {
    ro?.disconnect()
    window.removeEventListener('resize', update)
  })

  return { scroller, canLeft, canRight, update, scrollBy, scrollIntoView }
}
