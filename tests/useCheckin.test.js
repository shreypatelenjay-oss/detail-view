import { describe, it, expect, beforeEach } from 'vitest'
import { useCheckin } from '../src/composables/useCheckin.js'

describe('useCheckin', () => {
  it('starts inactive with no start time', () => {
    const { active, startTime } = useCheckin()
    expect(active.value).toBe(false)
    expect(startTime.value).toBeNull()
  })

  it('start() sets active to true and records a Date', () => {
    const { active, startTime, start } = useCheckin()
    start()
    expect(active.value).toBe(true)
    expect(startTime.value).toBeInstanceOf(Date)
  })

  it('stop() clears active and startTime', () => {
    const { active, startTime, start, stop } = useCheckin()
    start()
    stop()
    expect(active.value).toBe(false)
    expect(startTime.value).toBeNull()
  })

  it('start() records a time close to now', () => {
    const before = new Date()
    const { startTime, start } = useCheckin()
    start()
    const after = new Date()
    expect(startTime.value.getTime()).toBeGreaterThanOrEqual(before.getTime())
    expect(startTime.value.getTime()).toBeLessThanOrEqual(after.getTime())
  })
})
