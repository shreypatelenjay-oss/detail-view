import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { usePermissions } from '../src/composables/usePermissions.js'
import { appConfig, setAppConfig } from '../src/config/appConfig.js'

// Reset permissions after every test
afterEach(() => {
  setAppConfig({ permissions: null })
})

describe('usePermissions — open mode (no permissions)', () => {
  it('can() returns true for any action', () => {
    const { can } = usePermissions()
    expect(can('leads.update')).toBe(true)
    expect(can('anything')).toBe(true)
  })

  it('canUpdate, canDelete, canCreate return true', () => {
    const { canUpdate, canDelete, canCreate } = usePermissions()
    expect(canUpdate('leads')).toBe(true)
    expect(canDelete('leads')).toBe(true)
    expect(canCreate('leads')).toBe(true)
  })

  it('canEdit returns true when fieldDefEditable is true', () => {
    const { canEdit } = usePermissions()
    expect(canEdit('leads', 'name', true)).toBe(true)
  })

  it('canEdit returns false when fieldDefEditable is false', () => {
    const { canEdit } = usePermissions()
    expect(canEdit('leads', 'name', false)).toBe(false)
  })

  it('canView returns true for any field', () => {
    const { canView } = usePermissions()
    expect(canView('leads', 'ssn')).toBe(true)
  })

  it('canStage returns true for any stage', () => {
    const { canStage } = usePermissions()
    expect(canStage('leads', 'closed_won')).toBe(true)
  })

  it('canAction returns true for any action', () => {
    const { canAction } = usePermissions()
    expect(canAction('leads', 'whatsapp')).toBe(true)
  })
})

describe('usePermissions — gated mode (permissions object present)', () => {
  beforeEach(() => {
    setAppConfig({
      permissions: {
        'leads.view':   true,
        'leads.update': true,
        'leads.delete': false,
        'leads.create': true,
        fields: {
          leads: {
            ssn:     { edit: false },
            revenue: { view: false },
          },
        },
        stages: {
          leads: { closed_won: false },
        },
        actions: {
          leads: { whatsapp: true, sms: false },
        },
      },
    })
  })

  it('canUpdate returns true when module update is granted', () => {
    const { canUpdate } = usePermissions()
    expect(canUpdate('leads')).toBe(true)
  })

  it('canDelete returns false when module delete is denied', () => {
    const { canDelete } = usePermissions()
    expect(canDelete('leads')).toBe(false)
  })

  it('canCreate returns true', () => {
    const { canCreate } = usePermissions()
    expect(canCreate('leads')).toBe(true)
  })

  it('canView returns false for revenue (view: false override)', () => {
    const { canView } = usePermissions()
    expect(canView('leads', 'revenue')).toBe(false)
  })

  it('canView returns true for name (no override)', () => {
    const { canView } = usePermissions()
    expect(canView('leads', 'name')).toBe(true)
  })

  it('canEdit returns false for ssn (edit: false override)', () => {
    const { canEdit } = usePermissions()
    expect(canEdit('leads', 'ssn', true)).toBe(false)
  })

  it('canEdit returns true for name (no override, editable)', () => {
    const { canEdit } = usePermissions()
    expect(canEdit('leads', 'name', true)).toBe(true)
  })

  it('canEdit returns false when fieldDefEditable is false regardless of permissions', () => {
    const { canEdit } = usePermissions()
    expect(canEdit('leads', 'name', false)).toBe(false)
  })

  it('canStage returns false for closed_won (stage matrix denies it)', () => {
    const { canStage } = usePermissions()
    expect(canStage('leads', 'closed_won')).toBe(false)
  })

  it('canStage returns true for a stage not in the matrix', () => {
    const { canStage } = usePermissions()
    expect(canStage('leads', 'qualified')).toBe(true)
  })

  it('canAction returns true for whatsapp', () => {
    const { canAction } = usePermissions()
    expect(canAction('leads', 'whatsapp')).toBe(true)
  })

  it('canAction returns false for sms', () => {
    const { canAction } = usePermissions()
    expect(canAction('leads', 'sms')).toBe(false)
  })

  it('canAction falls back to canUpdate for actions not in the map', () => {
    const { canAction } = usePermissions()
    // 'call' is not in actions.leads — fallback to leads.update = true
    expect(canAction('leads', 'call')).toBe(true)
  })

  it('returns false for an unknown module', () => {
    const { canUpdate } = usePermissions()
    expect(canUpdate('unknown_module')).toBe(false)
  })
})
