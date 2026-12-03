import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { formatPrice } from '../data/products'
import type { CartItem } from '../types'
import { readCheckout } from '../lib/checkout'
import { useDialogFocus } from '../hooks/useDialogFocus'
import '../purchase.css'

interface CartDrawerProps {
  open: boolean
  items: CartItem[]
  subtotal: number
  onClose: () => void
  onQuantity: (key: string, quantity: number) => void
  onRemove: (key: string) => void
  onCheckout: () => void
  onShop: () => void
}

export function CartDrawer({ open, items, subtotal, onClose, onQuantity, onRemove, onCheckout, onShop }: CartDrawerProps) {
  const hasOrder = open && Boolean(readCheckout())

  const panel = useDialogFocus(open, onClose)

  return (
    <div className={`drawer-backdrop ${open ? 'open' : ''}`} inert={!open} onMouseDown={onClose}>
      <aside ref={panel} tabIndex={-1} className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart" onMouseDown={(event) => event.stopPropagation()}>
        <header className="drawer-header">
          <h2>Your cart <span>({items.reduce((total, item) => total + item.quantity, 0)})</span></h2>
          <button className="icon-button" onClick={onClose} aria-label="Close cart"><X size={20} /></button>
        </header>
        {items.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon"><ShoppingBag size={32} strokeWidth={1.3} /></div>
            <h3>Your cart is empty</h3>
            <p>Add an accessory to start an order.</p>
            <button className="button button-primary" onClick={hasOrder ? onCheckout : onShop}>{hasOrder ? 'View your order' : 'Shop accessories'} <ArrowRight size={17} /></button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <article className="cart-item" key={item.key}>
                  {item.product.image && <div className="cart-item-art"><img src={item.product.image} alt="" /></div>}
                  <div className="cart-item-content">
                    <div className="cart-item-top"><h3>{item.product.name}</h3><button onClick={() => onRemove(item.key)} aria-label={`Remove ${item.product.name}`}><Trash2 size={15} /></button></div>
                    <p>{formatPrice(item.product.price)} each{item.finish !== 'Standard' ? ` · ${item.finish}` : ''}{item.size ? ` · ${item.size}` : ''}</p>
                    <div className="cart-item-bottom">
                      <div className="quantity-control"><button onClick={() => onQuantity(item.key, item.quantity - 1)} aria-label="Decrease quantity"><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => onQuantity(item.key, item.quantity + 1)} aria-label="Increase quantity"><Plus size={13} /></button></div>
                      <strong>{formatPrice(item.product.price * item.quantity)}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <footer className="cart-footer">
              <div className="cart-subtotal"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              <p>Delivery and taxes are calculated at checkout.</p>
              <button className="button button-primary button-full" onClick={onCheckout}>{hasOrder ? 'View your order' : 'Continue to checkout'} <ArrowRight size={17} /></button>
              <button className="purchase-continue" onClick={onClose}>Continue shopping</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
