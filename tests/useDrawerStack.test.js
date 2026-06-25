import { describe, it, expect } from 'vitest'
import { useDrawerStack } from '../src/composables/useDrawerStack.js'

describe('useDrawerStack', () => {
  it('starts with no drawer open', () => {
    const { open } = useDrawerStack()
    expect(open.value.name).toBeNull()
    expect(open.value.data).toBeNull()
  })

  it('openDrawer sets name and optional data', () => {
    const { open, openDrawer } = useDrawerStack()
    openDrawer('changeLog', { recordId: '42' })
    expect(open.value.name).toBe('changeLog')
    expect(open.value.data).toEqual({ recordId: '42' })
  })

  it('openDrawer with no data defaults data to null', () => {
    const { open, openDrawer } = useDrawerStack()
    openDrawer('avatar')
    expect(open.value.data).toBeNull()
  })

  it('closeDrawer resets to initial state', () => {
    const { open, openDrawer, closeDrawer } = useDrawerStack()
    openDrawer('changeLog')
    closeDrawer()
    expect(open.value.name).toBeNull()
    expect(open.value.data).toBeNull()
  })

  it('opening a second drawer replaces the first', () => {
    const { open, openDrawer } = useDrawerStack()
    openDrawer('first')
    openDrawer('second')
    expect(open.value.name).toBe('second')
  })
})
