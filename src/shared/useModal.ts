import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'

let openCount = 0
let originalOverflow = ''
let originalInert = false
let returnTarget: HTMLElement | SVGElement | null = null

/** Focus/scroll handling shared by the guide and the bottom sheet. */
export function useModal(open: () => boolean, panel: Ref<HTMLElement | null>, close: () => void) {
  let active = false
  const focusable = () => Array.from(panel.value?.querySelectorAll<HTMLElement>(
    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]',
  ) ?? []).filter((element) => element.getClientRects().length > 0)
  function focusFirst() { (focusable()[0] ?? panel.value)?.focus({ preventScroll: true }) }
  function handleFocus(event: FocusEvent) {
    if (active && panel.value && !panel.value.contains(event.target as Node)) focusFirst()
  }
  function handleKey(event: KeyboardEvent) {
    if (!active) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'Tab') {
      const elements = focusable()
      const first = elements[0]
      const last = elements.at(-1)
      if (!first || (event.shiftKey && document.activeElement === first) ||
        (!event.shiftKey && document.activeElement === last) || document.activeElement === panel.value) {
        event.preventDefault()
        if (event.shiftKey && last) last.focus()
        else focusFirst()
      }
    }
  }
  function deactivate() {
    if (!active) return
    active = false
    document.removeEventListener('keydown', handleKey)
    document.removeEventListener('focusin', handleFocus)
    if (panel.value) panel.value.inert = true
    openCount -= 1
    if (openCount === 0) {
      document.body.style.overflow = originalOverflow
      const app = document.getElementById('app')
      if (app) app.inert = originalInert
      void nextTick(() => {
        if (openCount !== 0) return
        const target = returnTarget?.isConnected && returnTarget !== document.body && !returnTarget.closest('[inert]')
          ? returnTarget : document.querySelector<HTMLElement>('[data-dialog-return]')
        target?.focus({ preventScroll: true })
      })
    }
  }
  watch(open, async (value) => {
    if (!value) { deactivate(); return }
    if (active) return
    const app = document.getElementById('app')
    if (openCount === 0) {
      const element = document.activeElement
      if ((element instanceof HTMLElement || element instanceof SVGElement) && !element.closest('[role="dialog"]')) {
        returnTarget = element
      }
      originalOverflow = document.body.style.overflow
      originalInert = app?.inert ?? false
      document.body.style.overflow = 'hidden'
      if (app) app.inert = true
    }
    openCount += 1
    active = true
    await nextTick()
    if (!active) return
    if (panel.value) panel.value.inert = false
    focusFirst()
    document.addEventListener('keydown', handleKey)
    document.addEventListener('focusin', handleFocus)
  }, { immediate: true, flush: 'sync' })
  onBeforeUnmount(deactivate)
}
