import { describe, it, expect, beforeEach } from 'vitest'
import { ref } from 'vue'
import { useRecordComments } from '../src/composables/useRecordComments.js'

function makeComments(initial = []) {
  const record = ref({ id: '1', comments: initial })
  const composable = useRecordComments(() => record.value)
  return { record, ...composable }
}

describe('useRecordComments', () => {
  it('initialises from the source record', () => {
    const existing = [{ id: 'c1', text: 'hello', author: 'Alice', createdAt: '2024-01-01T00:00:00Z' }]
    const { comments } = makeComments(existing)
    expect(comments.value).toHaveLength(1)
    expect(comments.value[0].text).toBe('hello')
  })

  it('starts empty when record has no comments', () => {
    const { comments } = makeComments()
    expect(comments.value).toHaveLength(0)
  })

  it('add() prepends a new comment', () => {
    const { comments, add } = makeComments()
    add({ text: 'Great lead!', author: 'Bob' })
    expect(comments.value).toHaveLength(1)
    expect(comments.value[0].text).toBe('Great lead!')
    expect(comments.value[0].author).toBe('Bob')
  })

  it('add() returns the newly created comment', () => {
    const { add } = makeComments()
    const c = add({ text: 'test' })
    expect(c).toHaveProperty('id')
    expect(c).toHaveProperty('createdAt')
    expect(c.text).toBe('test')
  })

  it('add() sets default author to "You"', () => {
    const { add } = makeComments()
    const c = add({ text: 'silent' })
    expect(c.author).toBe('You')
  })

  it('add() assigns unique ids to successive comments', () => {
    const { comments, add } = makeComments()
    add({ text: 'a' })
    add({ text: 'b' })
    expect(comments.value[0].id).not.toBe(comments.value[1].id)
  })

  it('reset() replaces comments with a new array', () => {
    const { comments, add, reset } = makeComments()
    add({ text: 'old' })
    reset([{ id: 'x', text: 'fresh', author: 'Z', createdAt: '2025-01-01T00:00:00Z' }])
    expect(comments.value).toHaveLength(1)
    expect(comments.value[0].text).toBe('fresh')
  })

  it('reset(null) empties the list', () => {
    const { comments, add, reset } = makeComments()
    add({ text: 'temp' })
    reset(null)
    expect(comments.value).toHaveLength(0)
  })

  it('is a deep clone — mutating source does not affect comments', () => {
    const src = [{ id: 'c1', text: 'original', author: 'A', createdAt: '' }]
    const { record, comments } = makeComments(src)
    record.value.comments[0].text = 'mutated'
    // comments was cloned at init, should still be 'original'
    expect(comments.value[0].text).toBe('original')
  })
})
