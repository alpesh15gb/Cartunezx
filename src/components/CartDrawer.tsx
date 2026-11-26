import { useEffect } from 'react'
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck, Wrench } from 'lucide-react'
import { formatPrice, getProductImage } from '../data/products'
import type { CartItem } from '../types'
import { readCheckout } from '../lib/checkout'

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
  const remaining = Math.max(0, 1999 - subtotal)
  const progress = Math.min(100, (subtotal / 1999) * 100)
  const hasOrder = open && Boolean(readCheckout())

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose, open])

  return (
    <div className={`drawer-backdrop ${open ? 'open' : ''}`} onMouseDown={onClose}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart" onMouseDown={(event) => event.stopPropagation()}>
        <header className="drawer-header">
          <div><span className="eyebrow">Your selection</span><h2>Cart <span>({items.reduce((total, item) => total + item.quantity, 0)})</span></h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close cart"><span className="close-glyph">×</span></button>
        </header>
        {items.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon"><ShoppingBag size={32} strokeWidth={1.3} /></div>
            <h3>Your next chapter starts here.</h3>
            <p>Explore accessories, save your direction and bring your vehicle to the Cartunez studio.</p>
            <button className="button button-primary" onClick={hasOrder ? onCheckout : onShop}>{hasOrder ? 'View your order' : 'Explore the catalogue'} <ArrowRight size={17} /></button>
          </div>
        ) : (
          <>
            <div className="shipping-progress">
              <div><Truck size={16} /><span>{remaining > 0 ? `You’re ${formatPrice(remaining)} from free delivery` : 'Free delivery unlocked'}</span></div>
              <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
            </div>
            <div className="cart-items">
              {items.map((item) => (
                <article className="cart-item" key={item.key}>
                  <div className="cart-item-art"><img src={getProductImage(item.product)} alt="" /></div>
                  <div className="cart-item-content">
                    <div className="cart-item-top"><h3>{item.product.name}</h3><button onClick={() => onRemove(item.key)} aria-label={`Remove ${item.product.name}`}><Trash2 size={15} /></button></div>
                    <p>{item.product.brand || item.product.category}{item.finish !== 'Standard' ? ` / ${item.finish}` : ''}{item.size ? ` / ${item.size}` : ''}</p>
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
              <p>Magento calculates delivery and taxes at checkout.</p>
              <button className="button button-primary button-full" onClick={onCheckout}>{hasOrder ? 'View your order' : 'Continue to checkout'} <ArrowRight size={17} /></button>
              <div className="cart-trust"><span><Wrench size={15} /> Studio fitting available</span><span><ShieldCheck size={15} /> Fitment confirmed by our team</span></div>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
