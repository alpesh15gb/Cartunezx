import { useLayoutEffect, useRef } from 'react'

const openDialogs: HTMLElement[] = []
let originalOverflow = ''

function tabStops(dialog: HTMLElement) {
  const controls = dialog.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, summary, [tabindex]',
  )
  return Array.from(controls).filter((control) =>
    control.tabIndex >= 0 && !control.matches(':disabled') &&
    control.getClientRects().length > 0 && getComputedStyle(control).visibility === 'visible',
  )
}

export function useDialogFocus(open: boolean, onClose: () => void) {
  const panel = useRef<HTMLElement>(null)
  const close = useRef(onClose)
  useLayoutEffect(() => { close.current = onClose }, [onClose])

  useLayoutEffect(() => {
    const dialog = panel.current
    if (!open || !dialog) return
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!openDialogs.length) {
      originalOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    openDialogs.push(dialog)
    const focusFirst = () => {
      const first = dialog.querySelector<HTMLElement>('[data-dialog-autofocus]') ?? tabStops(dialog)[0] ?? dialog
      first.focus({ preventScroll: true })
    }
    let frame = 0
    const focusWhenVisible = () => {
      if (getComputedStyle(dialog).visibility === 'visible') focusFirst()
      else frame = requestAnimationFrame(focusWhenVisible)
    }
    focusWhenVisible()

    const handleKey = (event: KeyboardEvent) => {
      if (openDialogs.at(-1) !== dialog || event.defaultPrevented) return
      if (event.key === 'Escape') {
        event.preventDefault()
        close.current()
        return
      }
      if (event.key !== 'Tab') return
      const controls = tabStops(dialog)
      const first = controls[0] ?? dialog
      const last = controls.at(-1) ?? dialog
      const active = document.activeElement
      if (!(active instanceof HTMLElement && controls.includes(active)) || active === (event.shiftKey ? first : last)) {
        event.preventDefault()
        const target = event.shiftKey ? last : first
        target.focus()
      }
    }

    const keepFocusInside = () => {
      // An action can intentionally focus its destination just before React dismisses the dialog.
      queueMicrotask(() => {
        if (openDialogs.at(-1) === dialog && !dialog.contains(document.activeElement)) focusFirst()
      })
    }
    document.addEventListener('keydown', handleKey)
    document.addEventListener('focusin', keepFocusInside)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('focusin', keepFocusInside)
      openDialogs.splice(openDialogs.indexOf(dialog), 1)
      if (!openDialogs.length) document.body.style.overflow = originalOverflow
      if (dialog.contains(document.activeElement) || document.activeElement === document.body) {
        if (opener?.isConnected) opener.focus({ preventScroll: true })
      }
    }
  }, [open])
  return panel
}
