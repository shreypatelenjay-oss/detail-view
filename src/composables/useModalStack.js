import { ref } from 'vue'

/**
 * Single-slot modal state — one modal at a time.
 * Mirror of `useDrawerStack` but kept distinct so a drawer and modal
 * can be open concurrently (e.g. drawer holds context, modal confirms).
 *
 * @typedef {{ name: string|null, data: any }} ModalState
 */
export function useModalStack() {
  const open = ref({ name: null, data: null })
  function openModal(name, data = null) {
    open.value = { name, data }
  }
  function closeModal() {
    open.value = { name: null, data: null }
  }
  return { open, openModal, closeModal }
}
