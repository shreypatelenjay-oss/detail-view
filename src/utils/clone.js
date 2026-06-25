import { isProxy, toRaw } from 'vue'

function rawValue(value) {
  return isProxy(value) ? toRaw(value) : value
}

function deepClone(v) {
  if (v === null || v === undefined) return v
  if (v instanceof Date) return new Date(v.getTime())
  if (Array.isArray(v)) return v.map(deepClone)
  if (typeof v === 'object') {
    const out = {}
    for (const key of Object.keys(v)) out[key] = deepClone(v[key])
    return out
  }
  return v
}

export function cloneData(value) {
  if (value === null || value === undefined) return value
  return deepClone(rawValue(value))
}
