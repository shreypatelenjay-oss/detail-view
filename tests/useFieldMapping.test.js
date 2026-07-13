/**
 * Mapping resolution runs in mock mode (VITE_MOCK_BOOT defaults to true in
 * tests), so fetchRecord answers from seed data.
 */
import { describe, it, expect } from 'vitest'
import '../src/modules/index.js' // seed mock data
import { useFieldMapping } from '../src/composables/useFieldMapping.js'

const config = {
  fields: {
    contactOwner: {
      type: 'relate',
      relateModule: 'contacts',
      relateLabelField: 'firstName',
      mapping: {
        mapsTo: [
          { field: 'jobTitle', from: 'jobTitle' },
          { field: 'department', from: 'department' },
        ],
      },
    },
    plainField: { type: 'text' },
  },
}

describe('useFieldMapping.resolveMapping', () => {
  const { resolveMapping } = useFieldMapping(() => config)

  it('returns no changes for a field without mapping config', async () => {
    const out = await resolveMapping('plainField', 'x', {})
    expect(out.mappedKeys).toEqual([])
    expect(out.changes).toEqual({})
  })

  it('auto-fills mapped targets from the related record', async () => {
    const out = await resolveMapping('contactOwner', 'contact_001', {})
    expect(out.mappedKeys).toEqual(['jobTitle', 'department'])
    expect(out.changes.jobTitle).toBe('Chief Technology Officer')
    expect(out.changes.department).toBe('Engineering')
  })

  it('accepts an array value (relate stored as [id])', async () => {
    const out = await resolveMapping('contactOwner', ['contact_002'], {})
    expect(out.changes.jobTitle).toBe('VP of Sales')
  })

  it('respects onlyIfEmpty by skipping already-filled targets', async () => {
    const cfg = {
      fields: {
        contactOwner: {
          ...config.fields.contactOwner,
          mapping: { ...config.fields.contactOwner.mapping, onlyIfEmpty: true },
        },
      },
    }
    const { resolveMapping: resolve } = useFieldMapping(() => cfg)
    const out = await resolve('contactOwner', 'contact_001', { jobTitle: 'Existing Title' })
    expect(out.mappedKeys).toEqual(['department'])
    expect(out.changes.jobTitle).toBeUndefined()
  })

  it('returns no changes when the related id does not resolve', async () => {
    const out = await resolveMapping('contactOwner', 'missing_id', {})
    expect(out.mappedKeys).toEqual([])
  })
})
