import { watch, nextTick } from 'vue'

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Traps keyboard focus inside a dialog element while it is open.
 *
 * @param {import('vue').Ref<HTMLElement|null>} cardRef - ref to the dialog card element
 * @param {() => boolean} isOpen - getter that returns whether the dialog is open
 * @param {() => void} onEscape - called when the user presses Escape
 * @returns {{ handleKeydown: (e: KeyboardEvent) => void }}
 */
export function useFocusTrap(cardRef, isOpen, onEscape) {
  let previouslyFocused = null

  watch(isOpen, async (val) => {
    if (val) {
      previouslyFocused = document.activeElement
      await nextTick()
      const focusable = getFocusable()
      if (focusable.length) focusable[0].focus()
    } else {
      previouslyFocused?.focus()
      previouslyFocused = null
    }
  })

  function getFocusable() {
    if (!cardRef.value) return []
    return Array.from(cardRef.value.querySelectorAll(FOCUSABLE_SELECTOR))
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      onEscape()
      return
    }
    if (e.key !== 'Tab') return

    const focusable = getFocusable()
    if (!focusable.length) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault()
        last.focus()
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  return { handleKeydown }
}
