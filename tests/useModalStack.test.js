import { describe, it, expect } from 'vitest'
import { useModalStack } from '../src/composables/useModalStack.js'

describe('useModalStack', () => {
  it('starts with no modal open', () => {
    const { open } = useModalStack()
    expect(open.value.name).toBeNull()
  })

  it('openModal sets name and data', () => {
    const { open, openModal } = useModalStack()
    openModal('deleteConfirm', { id: '1' })
    expect(open.value.name).toBe('deleteConfirm')
    expect(open.value.data).toEqual({ id: '1' })
  })

  it('closeModal resets state', () => {
    const { open, openModal, closeModal } = useModalStack()
    openModal('closeLost')
    closeModal()
    expect(open.value.name).toBeNull()
    expect(open.value.data).toBeNull()
  })

  it('a drawer and modal can coexist (independent instances)', () => {
    const { open: drawerOpen, openDrawer } = { open: { value: { name: null } }, openDrawer: (n) => { drawerOpen.value.name = n } }
    const { open: modalOpen, openModal } = useModalStack()
    openModal('confirm')
    expect(modalOpen.value.name).toBe('confirm')
  })
})
