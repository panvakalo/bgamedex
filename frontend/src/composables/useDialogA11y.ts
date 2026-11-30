import { onBeforeUnmount, onMounted, type Ref } from 'vue'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Escape-to-close, Tab focus trap and focus restore for a modal root element. */
export function useDialogA11y(root: Ref<HTMLElement | null>, close: () => void) {
  let opener: HTMLElement | null = null

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
      return
    }
    if (e.key !== 'Tab' || !root.value) return
    const items = Array.from(root.value.querySelectorAll<HTMLElement>(FOCUSABLE))
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || !root.value.contains(active))) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && (active === last || !root.value.contains(active))) {
      e.preventDefault()
      first.focus()
    }
  }

  onMounted(() => {
    opener = document.activeElement as HTMLElement | null
    document.addEventListener('keydown', onKeydown)
    const target = root.value?.querySelector<HTMLElement>('[autofocus], input, textarea') ?? root.value?.querySelector<HTMLElement>(FOCUSABLE)
    target?.focus()
  })

  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKeydown)
    opener?.focus?.()
  })
}
