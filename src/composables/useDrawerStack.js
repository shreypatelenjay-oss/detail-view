import { ref } from 'vue'

/**
 * Single-slot drawer state — only one drawer is open at a time.
 * Returns reactive `open` ({ name, data }) and open/close helpers.
 *
 * @typedef {{ name: string|null, data: any }} DrawerState
 */
export function useDrawerStack() {
  const open = ref({ name: null, data: null })
  function openDrawer(name, data = null) {
    open.value = { name, data }
  }
  function closeDrawer() {
    open.value = { name: null, data: null }
  }
  return { open, openDrawer, closeDrawer }
}
