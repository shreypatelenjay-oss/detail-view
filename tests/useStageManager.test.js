import { describe, it, expect } from 'vitest'
import { useStageManager } from '../src/composables/useStageManager.js'

const stages = {
  items: [
    { key: 'new', label: 'New' },
    { key: 'qualified', label: 'Qualified' },
    { key: 'closed_won', label: 'Closed Won', celebrate: true },
  ],
  statusField: 'status',
  statusMap: { new: 'New', qualified: 'Qualified', closed_won: 'Won' },
  closedLostValue: 'Closed Lost',
}

function makeManager(initial = 'new') {
  return useStageManager(() => stages, () => initial)
}

describe('useStageManager', () => {
  it('initialises currentStage from the initialStageRef', () => {
    const { currentStage } = makeManager('qualified')
    expect(currentStage.value).toBe('qualified')
  })

  it('falls back to the first stage when initial is null', () => {
    const { currentStage } = useStageManager(() => stages, () => null)
    expect(currentStage.value).toBe('new')
  })

  it('resolveStageItem returns the matching item', () => {
    const { resolveStageItem } = makeManager()
    expect(resolveStageItem('qualified')).toEqual({ key: 'qualified', label: 'Qualified' })
  })

  it('resolveStageItem returns null for unknown key', () => {
    const { resolveStageItem } = makeManager()
    expect(resolveStageItem('nonexistent')).toBeNull()
  })

  it('requestStage returns the matching StageItem', () => {
    const { requestStage } = makeManager()
    expect(requestStage('closed_won')).toMatchObject({ celebrate: true })
  })

  it('applyStage updates the stage key and statusField', () => {
    const { applyStage, currentStage } = makeManager('new')
    const base = { id: '1', stage: 'new', status: 'New' }
    const next = applyStage(base, 'qualified')
    expect(next.stage).toBe('qualified')
    expect(next.status).toBe('Qualified')
    expect(currentStage.value).toBe('qualified')
  })

  it('applyStage returns baseRecord unchanged for unknown key', () => {
    const { applyStage } = makeManager()
    const base = { id: '1', stage: 'new' }
    expect(applyStage(base, 'ghost')).toBe(base)
  })

  it('applyClosedLost marks closedLost and sets lostReason', () => {
    const { applyClosedLost } = makeManager()
    const base = { id: '1', status: 'New' }
    const next = applyClosedLost(base, 'Budget constraints')
    expect(next.closedLost).toBe(true)
    expect(next.lostReason).toBe('Budget constraints')
    expect(next.status).toBe('Closed Lost')
  })

  it('applyStage does not mutate the original record', () => {
    const { applyStage } = makeManager()
    const base = { id: '1', stage: 'new', status: 'New' }
    applyStage(base, 'qualified')
    expect(base.stage).toBe('new')
  })
})
