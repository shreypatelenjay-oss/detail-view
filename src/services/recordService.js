import { moduleConfigs, seedRecords } from '../modules/index.js'
import { cloneData } from '../utils/clone.js'
import { api } from './apiClient.js'

/**
 * Service abstraction — single seam between the UI and the data layer.
 *
 * Mode is controlled by the build-time env var VITE_MOCK_BOOT:
 *   VITE_MOCK_BOOT=true  (default / dev) — all calls are answered by the
 *     in-memory seed data; no HTTP requests are made.
 *   VITE_MOCK_BOOT=false (production)    — all calls issue real fetch()
 *     requests against the Laravel API via apiClient.js.
 *
 * Function signatures are identical in both modes — callers (store, components)
 * never change when the mock layer is swapped for real HTTP.
 *
 * Laravel API shape assumed (subject to final contract with backend team):
 *   GET    /api/modules/:module/config         → ModuleConfig
 *   GET    /api/:module/:id                    → record object (ETag header)
 *   GET    /api/:module/:id/siblings           → { prevId, nextId, index, total }
 *   GET    /api/:module?filter[:field]=:value  → { data: row[], meta: { total } }
 *   GET    /api/:module/:id/related-counts     → { module: count }
 *   PATCH  /api/:module/:id  (If-Match: etag)  → updated record (new ETag header)
 *   DELETE /api/:module/:id                    → 204 No Content
 *   POST   /api/:module/:id/comments           → created comment object
 */

const USE_MOCK = import.meta.env.VITE_MOCK_BOOT !== 'false'

const DELAY = 250
const delay = () => new Promise((r) => setTimeout(r, DELAY))

// ── Mock helpers ─────────────────────────────────────────────────────────────

function getMockRecords(moduleName) {
  const list = seedRecords[moduleName]
  if (!list) throw new Error(`Module "${moduleName}" not found.`)
  return list
}

// ── Public API ───────────────────────────────────────────────────────────────

/** GET /api/modules/:module/config */
export async function fetchModuleConfig(moduleName) {
  if (USE_MOCK) {
    await delay()
    const config = moduleConfigs[moduleName]
    if (!config) throw new Error(`Module "${moduleName}" not found.`)
    return config
  }
  return api.get(`/modules/${moduleName}/config`)
}

/**
 * GET /api/:module/:id
 * Returns { record, etag } so the caller can store the ETag for conflict detection.
 * In mock mode etag is a deterministic string based on id + updatedAt.
 */
export async function fetchRecord(moduleName, id) {
  if (USE_MOCK) {
    await delay()
    const found = getMockRecords(moduleName).find((r) => r.id === id)
    if (!found) throw new Error(`Record "${id}" not found in module "${moduleName}".`)
    const record = cloneData(found)
    return { record, etag: `mock-${id}-${record.updatedAt ?? '0'}` }
  }
  // Real mode — ETag is in the response header; apiClient returns body only.
  // We need direct fetch access for the header. Wrap here.
  const response = await fetch(`${import.meta.env.VITE_API_BASE ?? '/api'}/${moduleName}/${id}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error(`Failed to fetch record (${response.status})`)
  const record = await response.json()
  const etag = response.headers.get('ETag') ?? null
  return { record, etag }
}

/**
 * GET /api/:module/:id/siblings → { prevId, nextId, index, total }
 * Cursor-based — the backend knows the current sort order and returns only the
 * adjacent ids, not the full list. This keeps navigation O(1) regardless of
 * dataset size.
 */
export async function fetchSiblingContext(moduleName, id) {
  if (USE_MOCK) {
    await delay()
    const list = getMockRecords(moduleName)
    const idx = list.findIndex((r) => r.id === id)
    if (idx === -1) return { prevId: null, nextId: null, index: 0, total: list.length }
    return {
      prevId: idx > 0 ? list[idx - 1].id : null,
      nextId: idx < list.length - 1 ? list[idx + 1].id : null,
      index: idx + 1,
      total: list.length,
    }
  }
  return api.get(`/${moduleName}/${id}/siblings`)
}

/**
 * Kept for backward-compat with the router's beforeEnter guard (redirects
 * /:module → first record). Returns just an array of ids.
 * Production: GET /api/:module?fields[]=id&per_page=1 + cursor.
 */
export async function fetchSiblingIds(moduleName) {
  if (USE_MOCK) {
    await delay()
    return getMockRecords(moduleName).map((r) => r.id)
  }
  const res = await api.get(`/${moduleName}?fields[]=id&per_page=200`)
  return (res.data ?? []).map((r) => r.id)
}

/**
 * GET /api/:module?filter[:field]=:value&page=:page&per_page=:pageSize
 * Returns { rows, total, page, pageSize }
 */
export async function fetchFilteredRecords(
  moduleName,
  { field, value, page = 1, pageSize = 10 } = {}
) {
  if (USE_MOCK) {
    await delay()
    const list = getMockRecords(moduleName)
    const matched = field ? list.filter((r) => r[field] === value) : list
    const start = (page - 1) * pageSize
    return {
      rows: matched.slice(start, start + pageSize).map(cloneData),
      total: matched.length,
      page,
      pageSize,
    }
  }
  const qs = new URLSearchParams({
    ...(field ? { [`filter[${field}]`]: value } : {}),
    page,
    per_page: pageSize,
  })
  const res = await api.get(`/${moduleName}?${qs}`)
  return {
    rows: res.data ?? [],
    total: res.meta?.total ?? 0,
    page: res.meta?.current_page ?? page,
    pageSize,
  }
}

/**
 * GET /api/:module/:id/related-counts → { contacts: 3, activities: 18, … }
 */
export async function fetchRelatedCounts(parentModule, parentId, related = []) {
  if (USE_MOCK) {
    await delay()
    const out = {}
    for (const desc of related) {
      const list = seedRecords[desc.module]
      out[desc.module] = list ? list.filter((r) => r[desc.parentField] === parentId).length : null
    }
    return out
  }
  return api.get(`/${parentModule}/${parentId}/related-counts`)
}

/**
 * PATCH /api/:module/:id
 * `etag` — the ETag returned by the last fetchRecord/updateRecord call.
 * When supplied the server enforces optimistic locking: if the record was
 * updated by someone else since we fetched it, the server returns 409 and
 * apiClient throws a ConflictError containing the server's current version.
 *
 * Returns { record, etag } so the caller refreshes its stored ETag.
 */
export async function updateRecord(moduleName, id, payload, etag = null) {
  if (USE_MOCK) {
    await delay()
    const records = getMockRecords(moduleName)
    const idx = records.findIndex((r) => r.id === id)
    if (idx === -1) throw new Error(`Record "${id}" not found in module "${moduleName}".`)
    records[idx] = { ...records[idx], ...cloneData(payload), updatedAt: new Date().toISOString() }
    const record = cloneData(records[idx])
    return { record, etag: `mock-${id}-${record.updatedAt}` }
  }
  const headers = etag ? { 'If-Match': etag } : {}
  // apiClient throws ConflictError on 409
  const record = await api.patch(`/${moduleName}/${id}`, payload, headers)
  // In real mode the new ETag comes from the response header; for now return null
  // (the caller will re-fetch or accept the server body).
  return { record, etag: null }
}

/** DELETE /api/:module/:id */
export async function deleteRecord(moduleName, id) {
  if (USE_MOCK) {
    await delay()
    const records = getMockRecords(moduleName)
    const idx = records.findIndex((r) => r.id === id)
    if (idx === -1) throw new Error(`Record "${id}" not found in module "${moduleName}".`)
    records.splice(idx, 1)
    return id
  }
  await api.delete(`/${moduleName}/${id}`)
  return id
}

/**
 * POST /api/:module/:id/comments
 * Separate endpoint — comments are their own entity, not patched onto the record.
 * In mock mode the comment is prepended to the seed record's comments array so
 * navigation to the same record still shows it.
 *
 * @returns {Promise<object>} The created comment object
 */
export async function postComment(moduleName, id, { text, author = 'You', source = 'manual' }) {
  if (USE_MOCK) {
    await delay()
    const records = getMockRecords(moduleName)
    const rec = records.find((r) => r.id === id)
    const comment = {
      id: crypto.randomUUID(),
      text,
      author,
      source,
      createdAt: new Date().toISOString(),
    }
    if (rec) {
      rec.comments = [comment, ...(rec.comments ?? [])]
    }
    return cloneData(comment)
  }
  return api.post(`/${moduleName}/${id}/comments`, { text, author, source })
}
