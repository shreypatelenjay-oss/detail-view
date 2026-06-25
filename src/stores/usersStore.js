import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { crmUsers } from '../data/users.js'

/**
 * Users store — single source of truth for the workspace user directory.
 *
 * Backend integration: the boot adapter calls `setUsers(window.__DETAIL_BOOT__.users)`
 * once at startup. Components read via `useUsersStore().users` and stay reactive.
 *
 * @typedef {Object} CrmUser
 * @property {string} name
 * @property {string} role
 * @property {string} handle
 * @property {string} bg
 * @property {string} color
 */
export const useUsersStore = defineStore('users', () => {
  /** @type {import('vue').Ref<CrmUser[]>} */
  const users = ref([...crmUsers])

  // The first user in the list represents the logged-in user. Replaced at
  // startup by applyBoot when the backend sends a currentUser entry.
  const currentUser = computed(() => users.value[0] ?? null)

  function setUsers(next) {
    users.value = Array.isArray(next) ? [...next] : []
  }

  function findByHandle(handle) {
    return users.value.find((u) => u.handle === handle) ?? null
  }

  return { users, currentUser, setUsers, findByHandle }
})
