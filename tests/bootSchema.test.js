import { describe, it, expect } from 'vitest'
import { parseBoot, BootSchema } from '../src/boot/bootSchema.js'

describe('BootSchema', () => {
  it('accepts an empty object (all fields optional)', () => {
    expect(() => parseBoot({})).not.toThrow()
  })

  it('accepts a minimal valid payload', () => {
    const result = parseBoot({ app: { locale: 'en-US' } })
    expect(result.app.locale).toBe('en-US')
  })

  it('accepts a full payload with all sections', () => {
    const payload = {
      app: {
        locale: 'en-IN',
        currency: 'INR',
        timezone: 'Asia/Kolkata',
        dateFormat: 'medium',
        basePath: '/crm',
        featureFlags: { darkMode: true },
        permissions: { 'leads.update': true, 'leads.delete': false },
      },
      modules: {
        leads: {
          key: 'leads', label: 'Lead', pluralLabel: 'Leads',
          icon: 'pi-user', color: '#6366f1', bg: '#eef2ff',
          nav: true, navOrder: 1,
        },
      },
      users: [{ name: 'Alice', handle: 'alice', role: 'admin' }],
    }
    expect(() => parseBoot(payload)).not.toThrow()
  })

  it('throws a readable error when a field has the wrong type', () => {
    expect(() => parseBoot({ app: { locale: 123 } }))
      .toThrow(/Invalid window\.__DETAIL_BOOT__/)
  })

  it('throws when currency is not 3 chars', () => {
    expect(() => parseBoot({ app: { currency: 'USDD' } }))
      .toThrow()
  })

  it('throws when dateFormat is not one of the enum values', () => {
    expect(() => parseBoot({ app: { dateFormat: 'tiny' } }))
      .toThrow()
  })

  it('accepts unknown (passthrough) top-level keys', () => {
    const result = parseBoot({ _extra: 'hello' })
    expect(result._extra).toBe('hello')
  })
})

describe('parseBoot', () => {
  it('returns parsed data on success', () => {
    const data = parseBoot({ users: [{ name: 'Bob', handle: 'bob' }] })
    expect(data.users[0].name).toBe('Bob')
  })

  it('error message lists up to 5 offending paths', () => {
    let msg = ''
    try {
      parseBoot({
        app: {
          locale: 1, currency: 2, timezone: 3, dateFormat: 4, basePath: 5,
        },
      })
    } catch (e) {
      msg = e.message
    }
    expect(msg).toContain('app.locale')
  })
})
