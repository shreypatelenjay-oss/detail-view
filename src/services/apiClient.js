import { ApiError, AuthError, ConflictError, NotFoundError, ValidationError } from './errors.js'

/**
 * Reads the Laravel CSRF token from the standard meta tag:
 *   <meta name="csrf-token" content="...">
 * Falls back to null in environments where the DOM meta is not injected
 * (unit tests, standalone dev without a Laravel shell).
 *
 * @returns {string|null}
 */
function getCsrfToken() {
  return (
    (typeof document !== 'undefined' &&
      document.querySelector('meta[name="csrf-token"]')?.content) ||
    null
  )
}

/**
 * Base URL for all API requests. Override with VITE_API_BASE in .env files.
 * When embedded in Laravel at /crm, set VITE_API_BASE=/crm/api.
 */
const API_BASE = (import.meta.env.VITE_API_BASE ?? '/api').replace(/\/$/, '')

/**
 * Core HTTP client — wraps `fetch` with:
 *   - CSRF token injection (X-CSRF-TOKEN header, Laravel's standard)
 *   - Accept/Content-Type defaults
 *   - Typed error escalation (401→AuthError, 404→NotFoundError, etc.)
 *   - Optional ETag conflict detection (409→ConflictError)
 *
 * @param {'GET'|'POST'|'PATCH'|'PUT'|'DELETE'} method
 * @param {string}  path     Path relative to API_BASE, e.g. '/leads/abc123'
 * @param {object}  [body]   Request payload (JSON-serialised)
 * @param {object}  [extra]  Extra headers, e.g. { 'If-Match': etag }
 * @returns {Promise<any>}   Parsed JSON body
 */
export async function apiRequest(method, path, body = null, extra = {}) {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...extra,
  }

  const csrf = getCsrfToken()
  if (csrf) headers['X-CSRF-TOKEN'] = csrf

  const init = { method, headers }
  if (body !== null) init.body = JSON.stringify(body)

  const response = await fetch(`${API_BASE}${path}`, init)

  let data = null
  const contentType = response.headers.get('Content-Type') ?? ''
  if (contentType.includes('application/json')) {
    data = await response.json()
  }

  if (response.ok) return data

  // Map HTTP status to typed errors
  switch (response.status) {
    case 401:
    case 403:
      throw new AuthError(response.status, data?.message, data)
    case 404:
      throw new NotFoundError(data)
    case 409:
      // Optimistic-lock conflict — server body contains the current record
      throw new ConflictError(data)
    case 422:
      throw new ValidationError(data?.errors ?? {})
    default:
      throw new ApiError(response.status, data?.message ?? response.statusText, data)
  }
}

/**
 * Convenience shortcuts.
 */
export const api = {
  get: (path, extra) => apiRequest('GET', path, null, extra),
  post: (path, body, extra) => apiRequest('POST', path, body, extra),
  patch: (path, body, extra) => apiRequest('PATCH', path, body, extra),
  put: (path, body, extra) => apiRequest('PUT', path, body, extra),
  delete: (path, extra) => apiRequest('DELETE', path, null, extra),
}
