import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import DestructiveDialog from './DestructiveDialog.vue'

const props = { title: 'Delete game', message: 'Delete "Catan"?', confirmLabel: 'Delete' }

describe('DestructiveDialog', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('cancels on Escape', () => {
    const wrapper = mount(DestructiveDialog, { props, attachTo: document.body })

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

    expect(wrapper.emitted('cancel')).toHaveLength(1)
    wrapper.unmount()
  })

  it('exposes dialog semantics and focuses inside on open', () => {
    const wrapper = mount(DestructiveDialog, { props, attachTo: document.body })

    const dialog = document.body.querySelector('[role="alertdialog"]')
    expect(dialog?.getAttribute('aria-modal')).toBe('true')
    expect(dialog?.contains(document.activeElement)).toBe(true)
    wrapper.unmount()
  })
})
