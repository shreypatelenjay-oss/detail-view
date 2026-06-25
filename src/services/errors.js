/**
 * Typed API error hierarchy.
 *
 * The frontend distinguishes four categories of server error so that each can
 * be handled specifically at the call site rather than with generic catch-alls:
 *
 *  ApiError          — base class, wraps HTTP status + raw response body
 *  ConflictError     — 409: server version differs from the ETag we sent
 *  AuthError         — 401 / 403: token expired or permission denied
 *  NotFoundError     — 404
 *  ValidationError   — 422: field-level validation failures from Laravel
 */

export class ApiError extends Error {
  /**
   * @param {number} status   HTTP status code
   * @param {string} message  Human-readable summary
   * @param {any}    [data]   Raw parsed response body
   */
  constructor(status, message, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

/**
 * The PATCH request was rejected because the server's current version differs
 * from the ETag the client supplied. The `serverRecord` property contains the
 * server's current state so the UI can offer a merge/overwrite dialog.
 */
export class ConflictError extends ApiError {
  /**
   * @param {object} serverRecord  Server's current version of the record
   */
  constructor(serverRecord = null) {
    super(409, 'Record was modified by someone else. Please review the conflict.', serverRecord)
    this.name = 'ConflictError'
    this.serverRecord = serverRecord
  }
}

/** 401 / 403 — session expired or permission denied */
export class AuthError extends ApiError {
  constructor(status, message, data) {
    super(status, message || 'Authentication required.', data)
    this.name = 'AuthError'
  }
}

/** 404 — record or resource does not exist */
export class NotFoundError extends ApiError {
  constructor(data) {
    super(404, 'The requested record was not found.', data)
    this.name = 'NotFoundError'
  }
}

/**
 * 422 Unprocessable Entity — Laravel validation errors.
 * `errors` is the `errors` map from Laravel's JSON response:
 *   { fieldName: ['Error message one', 'Error message two'] }
 */
export class ValidationError extends ApiError {
  /**
   * @param {{ [field: string]: string[] }} errors
   */
  constructor(errors = {}) {
    const first = Object.values(errors).flat()[0] ?? 'Validation failed.'
    super(422, first, errors)
    this.name = 'ValidationError'
    this.errors = errors
  }
}
