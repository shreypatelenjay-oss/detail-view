import { describe, it, expect } from 'vitest'
import { ApiError, ConflictError, AuthError, NotFoundError, ValidationError } from '../src/services/errors.js'

describe('ApiError', () => {
  it('stores status, message, data', () => {
    const e = new ApiError(500, 'Server error', { trace: 'abc' })
    expect(e.status).toBe(500)
    expect(e.message).toBe('Server error')
    expect(e.data).toEqual({ trace: 'abc' })
    expect(e.name).toBe('ApiError')
  })

  it('is an instance of Error', () => {
    expect(new ApiError(400, 'bad')).toBeInstanceOf(Error)
  })
})

describe('ConflictError', () => {
  it('has status 409', () => {
    expect(new ConflictError().status).toBe(409)
  })

  it('stores serverRecord', () => {
    const rec = { id: '1', name: 'Alice' }
    const e = new ConflictError(rec)
    expect(e.serverRecord).toEqual(rec)
  })

  it('is an ApiError', () => {
    expect(new ConflictError()).toBeInstanceOf(ApiError)
  })
})

describe('AuthError', () => {
  it('has the supplied status (401 or 403)', () => {
    expect(new AuthError(403, 'Forbidden').status).toBe(403)
  })

  it('falls back to default message', () => {
    const e = new AuthError(401)
    expect(e.message).toBe('Authentication required.')
  })
})

describe('NotFoundError', () => {
  it('has status 404', () => {
    expect(new NotFoundError().status).toBe(404)
  })
})

describe('ValidationError', () => {
  it('has status 422', () => {
    expect(new ValidationError({}).status).toBe(422)
  })

  it('extracts the first error message as message', () => {
    const e = new ValidationError({ email: ['Invalid email', 'Required'] })
    expect(e.message).toBe('Invalid email')
  })

  it('stores full errors map', () => {
    const errors = { name: ['Required'], email: ['Invalid email'] }
    expect(new ValidationError(errors).errors).toEqual(errors)
  })

  it('falls back to "Validation failed." when errors is empty', () => {
    expect(new ValidationError({}).message).toBe('Validation failed.')
  })
})
