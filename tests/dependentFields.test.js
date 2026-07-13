import { describe, it, expect } from 'vitest'
import { expandDependentFields } from '../src/utils/dependentFields.js'

const fieldDefs = {
  competitor: { label: 'Competitor', type: 'select' },
  competitorDetail: {
    label: 'Specify Competitor',
    type: 'text',
    dependsOn: { field: 'competitor', value: 'Other' },
  },
  region: { label: 'Region', type: 'select' },
  regionNote: {
    label: 'Region Note',
    type: 'text',
    dependsOn: { field: 'region', values: ['APAC', 'EMEA'] },
  },
  // Nested: only revealed once competitorDetail is revealed AND filled.
  competitorUrl: {
    label: 'Competitor URL',
    type: 'url',
    dependsOn: { field: 'competitorDetail', value: 'Salesforce' },
  },
}

describe('expandDependentFields', () => {
  it('keeps base fields when no condition matches', () => {
    const out = expandDependentFields(fieldDefs, ['competitor'], { competitor: 'HubSpot' })
    expect(out).toEqual(['competitor'])
  })

  it('reveals a dependent on a single-value match', () => {
    const out = expandDependentFields(fieldDefs, ['competitor'], { competitor: 'Other' })
    expect(out).toContain('competitorDetail')
  })

  it('reveals a dependent on a values[] match', () => {
    const out = expandDependentFields(fieldDefs, ['region'], { region: 'APAC' })
    expect(out).toContain('regionNote')
  })

  it('does not reveal a dependent whose parent is not in the base set', () => {
    const out = expandDependentFields(fieldDefs, ['region'], { competitor: 'Other' })
    expect(out).not.toContain('competitorDetail')
  })

  it('expands recursively', () => {
    const out = expandDependentFields(fieldDefs, ['competitor'], {
      competitor: 'Other',
      competitorDetail: 'Salesforce',
    })
    expect(out).toContain('competitorDetail')
    expect(out).toContain('competitorUrl')
  })
})
