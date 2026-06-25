import { describe, it, expect } from 'vitest'
import { useBulkEdit } from '../src/composables/useBulkEdit.js'

describe('useBulkEdit', () => {
  it('starts inactive', () => {
    const { active } = useBulkEdit()
    expect(active.value).toBe(false)
  })

  it('begin() snapshots editable keys and activates', () => {
    const { active, draft, begin } = useBulkEdit()
    begin(['a', 'b'], { a: 1, b: 'x', c: 'ignored' })
    expect(active.value).toBe(true)
    expect(draft.a).toBe(1)
    expect(draft.b).toBe('x')
    expect(draft.c).toBeUndefined()
  })

  it('collectChanges() returns only keys that changed', () => {
    const { begin, setField, collectChanges } = useBulkEdit()
    begin(['a', 'b'], { a: 1, b: 'x' })
    setField('a', 1)        // unchanged
    setField('b', 'y')      // changed
    expect(collectChanges()).toEqual({ b: 'y' })
  })

  it('diffs array values by element', () => {
    const { begin, setField, collectChanges, changedCount } = useBulkEdit()
    begin(['emails'], { emails: ['a@x.com', 'b@x.com'] })
    setField('emails', ['a@x.com', 'b@x.com'])   // same → no change
    expect(changedCount.value).toBe(0)
    setField('emails', ['z@x.com', 'b@x.com'])   // first differs → change
    expect(collectChanges()).toEqual({ emails: ['z@x.com', 'b@x.com'] })
  })

  it('does not mutate the source record snapshot', () => {
    const { begin, setField, collectChanges } = useBulkEdit()
    const record = { tags: ['one'] }
    begin(['tags'], record)
    setField('tags', ['one', 'two'])
    collectChanges()
    expect(record.tags).toEqual(['one'])   // original untouched
  })

  it('cancel() clears state', () => {
    const { active, draft, begin, cancel } = useBulkEdit()
    begin(['a'], { a: 1 })
    cancel()
    expect(active.value).toBe(false)
    expect(draft.a).toBeUndefined()
  })

  it('setField() is a no-op before begin()', () => {
    const { setField, collectChanges } = useBulkEdit()
    setField('a', 1)
    expect(collectChanges()).toEqual({})
  })
})
