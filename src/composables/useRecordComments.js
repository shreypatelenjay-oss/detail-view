import { ref, watch } from 'vue'
import { cloneData } from '../utils/clone.js'

/**
 * Comments collection scoped to the current record. Holds an in-memory copy
 * (via cloneData) so local edits don't mutate the store record before the
 * save resolves.
 *
 * NOTE: comments are still embedded on the record payload. When the backend
 * exposes dedicated `POST /api/{module}/{id}/comments` endpoints, replace
 * `add()` with a service call and drop the include-on-save behavior at the
 * caller. Until then the parent merges `comments.value` into the saved record.
 *
 * @param {() => object} sourceRecordRef Reactive getter for the source record.
 */
export function useRecordComments(sourceRecordRef) {
  const comments = ref(cloneData(sourceRecordRef()?.comments ?? []))

  watch(sourceRecordRef, (next) => {
    comments.value = cloneData(next?.comments ?? [])
  })

  function add({ text, author = 'You', source = 'manual' }) {
    const next = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()),
      text,
      author,
      createdAt: new Date().toISOString(),
      source,
    }
    comments.value.unshift(next)
    return next
  }

  function reset(value) {
    comments.value = cloneData(value ?? [])
  }

  return { comments, add, reset }
}
