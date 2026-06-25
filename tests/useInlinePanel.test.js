import { describe, it, expect } from 'vitest'
import { useInlinePanel } from '../src/composables/useInlinePanel.js'

describe('useInlinePanel', () => {
  it('starts with no active panel', () => {
    const { active } = useInlinePanel()
    expect(active.value).toBeNull()
  })

  it('set() activates the given type', () => {
    const { active, set } = useInlinePanel()
    set('whatsapp')
    expect(active.value).toBe('whatsapp')
  })

  it('set() with the same type toggles it off', () => {
    const { active, set } = useInlinePanel()
    set('email')
    set('email')
    expect(active.value).toBeNull()
  })

  it('set() with a different type switches panels', () => {
    const { active, set } = useInlinePanel()
    set('call')
    set('sms')
    expect(active.value).toBe('sms')
  })

  it('close() clears the active panel', () => {
    const { active, set, close } = useInlinePanel()
    set('call')
    close()
    expect(active.value).toBeNull()
  })
})
