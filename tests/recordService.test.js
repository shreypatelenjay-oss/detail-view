/**
 * Unit tests for recordService in mock mode (VITE_MOCK_BOOT defaults to true
 * in tests since the env var is not set).
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { seedRecords } from '../src/modules/index.js'

// Import service after modules so seed data is present
import {
  fetchModuleConfig,
  fetchRecord,
  fetchSiblingContext,
  fetchFilteredRecords,
  updateRecord,
  deleteRecord,
  postComment,
} from '../src/services/recordService.js'

const MODULE = 'leads'

describe('fetchModuleConfig', () => {
  it('returns the config for a known module', async () => {
    const config = await fetchModuleConfig(MODULE)
    expect(config).toHaveProperty('module', MODULE)
  })

  it('throws for an unknown module', async () => {
    await expect(fetchModuleConfig('ghost')).rejects.toThrow()
  })
})

describe('fetchRecord', () => {
  it('returns { record, etag } for a known id', async () => {
    const id = seedRecords[MODULE][0].id
    const { record, etag } = await fetchRecord(MODULE, id)
    expect(record.id).toBe(id)
    expect(typeof etag).toBe('string')
  })

  it('throws for an unknown id', async () => {
    await expect(fetchRecord(MODULE, 'nonexistent')).rejects.toThrow()
  })
})

describe('fetchSiblingContext', () => {
  it('returns prevId/nextId/index/total', async () => {
    const list = seedRecords[MODULE]
    const mid  = list[1].id
    const ctx  = await fetchSiblingContext(MODULE, mid)
    expect(ctx.prevId).toBe(list[0].id)
    expect(ctx.nextId).toBe(list[2]?.id ?? null)
    expect(ctx.total).toBe(list.length)
    expect(ctx.index).toBe(2)
  })

  it('first record has no prevId', async () => {
    const id  = seedRecords[MODULE][0].id
    const ctx = await fetchSiblingContext(MODULE, id)
    expect(ctx.prevId).toBeNull()
  })

  it('last record has no nextId', async () => {
    const list = seedRecords[MODULE]
    const id   = list[list.length - 1].id
    const ctx  = await fetchSiblingContext(MODULE, id)
    expect(ctx.nextId).toBeNull()
  })

  it('returns index=0 and total for an unknown id', async () => {
    const ctx = await fetchSiblingContext(MODULE, 'ghost')
    expect(ctx.prevId).toBeNull()
    expect(ctx.nextId).toBeNull()
    expect(ctx.total).toBe(seedRecords[MODULE].length)
  })
})

describe('fetchFilteredRecords', () => {
  it('returns all records when no filter is given', async () => {
    const { rows, total } = await fetchFilteredRecords(MODULE)
    expect(rows.length).toBeGreaterThan(0)
    expect(total).toBe(seedRecords[MODULE].length)
  })

  it('filters by a known field/value', async () => {
    const target = seedRecords[MODULE][0]
    const someField = Object.keys(target).find(k => typeof target[k] === 'string' && k !== 'id')
    if (!someField) return
    const { rows } = await fetchFilteredRecords(MODULE, {
      field: someField,
      value: target[someField],
    })
    expect(rows.every(r => r[someField] === target[someField])).toBe(true)
  })

  it('paginates correctly', async () => {
    const all  = seedRecords[MODULE]
    if (all.length < 2) return
    const { rows, total } = await fetchFilteredRecords(MODULE, { page: 1, pageSize: 1 })
    expect(rows).toHaveLength(1)
    expect(total).toBe(all.length)
  })
})

describe('updateRecord', () => {
  it('returns { record, etag } with the updated fields', async () => {
    const id = seedRecords[MODULE][0].id
    const { record, etag } = await updateRecord(MODULE, id, { name: 'Updated Name' })
    expect(record.name).toBe('Updated Name')
    expect(typeof etag).toBe('string')
  })

  it('persists the update in seedRecords', async () => {
    const id = seedRecords[MODULE][0].id
    await updateRecord(MODULE, id, { __testMarker: 'batch3' })
    const { record } = await fetchRecord(MODULE, id)
    expect(record.__testMarker).toBe('batch3')
  })

  it('throws for an unknown id', async () => {
    await expect(updateRecord(MODULE, 'ghost', {})).rejects.toThrow()
  })
})

describe('deleteRecord', () => {
  it('removes the record from seedRecords and returns the id', async () => {
    const originalLen = seedRecords[MODULE].length
    const id = seedRecords[MODULE][seedRecords[MODULE].length - 1].id
    const returned = await deleteRecord(MODULE, id)
    expect(returned).toBe(id)
    expect(seedRecords[MODULE].find(r => r.id === id)).toBeUndefined()
    expect(seedRecords[MODULE].length).toBe(originalLen - 1)
  })
})

describe('postComment', () => {
  it('returns a comment object with id and createdAt', async () => {
    const id = seedRecords[MODULE][0].id
    const comment = await postComment(MODULE, id, { text: 'Hello', author: 'Alice' })
    expect(comment).toHaveProperty('id')
    expect(comment).toHaveProperty('createdAt')
    expect(comment.text).toBe('Hello')
    expect(comment.author).toBe('Alice')
  })

  it('prepends the comment to the seed record', async () => {
    const id = seedRecords[MODULE][0].id
    await postComment(MODULE, id, { text: 'Seed check' })
    const rec = seedRecords[MODULE].find(r => r.id === id)
    expect(rec.comments[0].text).toBe('Seed check')
  })

  it('defaults author to "You"', async () => {
    const id = seedRecords[MODULE][0].id
    const c  = await postComment(MODULE, id, { text: 'anon' })
    expect(c.author).toBe('You')
  })
})
