import { describe, it, expect } from 'vitest'
import { cloneData } from '../src/utils/clone.js'

describe('cloneData', () => {
  it('returns null for null', () => {
    expect(cloneData(null)).toBeNull()
  })

  it('returns undefined for undefined', () => {
    expect(cloneData(undefined)).toBeUndefined()
  })

  it('clones a plain object deeply', () => {
    const src = { a: 1, b: { c: 2 } }
    const result = cloneData(src)
    expect(result).toEqual(src)
    expect(result).not.toBe(src)
    expect(result.b).not.toBe(src.b)
  })

  it('clones an array deeply', () => {
    const src = [{ id: 1 }, { id: 2 }]
    const result = cloneData(src)
    expect(result).toEqual(src)
    expect(result[0]).not.toBe(src[0])
  })

  it('clones a Date preserving its time', () => {
    const d = new Date(2024, 0, 15)
    const result = cloneData(d)
    expect(result).toBeInstanceOf(Date)
    expect(result.getTime()).toBe(d.getTime())
    expect(result).not.toBe(d)
  })

  it('passes through primitives unchanged', () => {
    expect(cloneData(42)).toBe(42)
    expect(cloneData('hello')).toBe('hello')
    expect(cloneData(true)).toBe(true)
  })

  it('handles nested arrays', () => {
    const src = { tags: ['a', 'b'] }
    const result = cloneData(src)
    result.tags.push('c')
    expect(src.tags).toHaveLength(2)
  })
})
