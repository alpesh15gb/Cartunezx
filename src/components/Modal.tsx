import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useDialogFocus } from '../hooks/useDialogFocus'

interface ModalProps {
  title: string
  eyebrow?: string
  children: ReactNode
  onClose: () => void
  wide?: boolean
  className?: string
}

export function Modal({ title, eyebrow, children, onClose, wide = false, className = '' }: ModalProps) {
  const panel = useDialogFocus(true, onClose)

  return createPortal(
    <div className={`modal-backdrop ${className}`} onMouseDown={onClose}>
      <section ref={panel} tabIndex={-1} className={`modal-panel ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.stopPropagation()}>
        <header className="modal-header">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2>{title}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button>
        </header>
        {children}
      </section>
    </div>,
    document.body,
  )
}
