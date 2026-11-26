import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Minus, Plus, ShieldCheck, Truck, Wrench } from 'lucide-react'
import { formatPrice, getProductImage } from '../data/products'
import { getMagentoProductUrl } from '../lib/magento'
import type { Product } from '../types'
import { Modal } from './Modal'

interface QuickViewProps {
  product: Product | null
  onClose: () => void
  onAdd: (product: Product, options: { finish: string; size?: string; quantity: number }) => void
}

export function QuickView({ product, onClose, onAdd }: QuickViewProps) {
  const [finish, setFinish] = useState(product?.finishes[0] || 'Standard')
  const [size, setSize] = useState(product?.sizes?.[0])
  const [quantity, setQuantity] = useState(1)

  if (!product) return null
  const hasOptions = product.finishes.some((option) => option !== 'Standard')
  const available = product.stockStatus !== 'OUT_OF_STOCK'

  return (
    <Modal title={product.name} eyebrow={product.tagline} onClose={onClose} wide className="quick-view-modal">
      <div className="quick-view-layout">
        <div className="quick-view-art">
          <img src={getProductImage(product)} alt={product.image ? product.name : `${product.name} — category visual`} />
          {product.badge && <span className="product-badge">{product.badge}</span>}
          {!product.image && <span className="quick-category-note">Representative category visual</span>}
          <div className="quick-art-caption"><span><ShieldCheck size={14} /> Cartunez catalogue</span><a href={getMagentoProductUrl(product)} target="_blank" rel="noreferrer">View on Magento <ArrowUpRight size={13} /></a></div>
        </div>
        <div className="quick-view-details">
          <div className="quick-stock"><i className={available ? 'in-stock' : ''} />{available ? 'Available to order' : 'Confirm availability with the studio'}</div>
          <div className="quick-price">{formatPrice(product.price)} {product.compareAt && <del>{formatPrice(product.compareAt)}</del>}</div>
          <p className="quick-description">{product.description}</p>
          {hasOptions && (
            <div className="option-group">
              <div className="option-label"><span>Finish</span><strong>{finish}</strong></div>
              <div className="finish-options">
                {product.finishes.map((option) => <button key={option} className={finish === option ? 'selected' : ''} onClick={() => setFinish(option)} aria-label={option} title={option} aria-pressed={finish === option}>{finish === option && <Check size={13} />}</button>)}
              </div>
            </div>
          )}
          {product.sizes && (
            <div className="option-group">
              <div className="option-label"><span>Size</span><small>Select your preferred option</small></div>
              <div className="size-options">{product.sizes.map((option) => <button key={option} className={size === option ? 'selected' : ''} onClick={() => setSize(option)} aria-pressed={size === option}>{option}</button>)}</div>
            </div>
          )}
          <div className="quick-purchase">
            <div className="quantity-control large"><button onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={15} /></button><span>{quantity}</span><button onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity"><Plus size={15} /></button></div>
            <button className="button button-primary" disabled={!available} onClick={() => { onAdd(product, { finish, size, quantity }); onClose() }}>{available ? 'Add to cart' : 'Check availability'} <ArrowRight size={17} /></button>
          </div>
          <div className="quick-benefits"><span><Truck size={15} /> Free delivery over ₹1,999</span><span><Wrench size={15} /> S.P. Road studio fitting</span></div>
          <div className="quick-features">{product.features.map((feature) => <span key={feature}><Check size={13} /> {feature}</span>)}</div>
          <details className="fitment-details"><summary><Wrench size={14} /> Vehicle compatibility</summary><div>{product.fitment.length ? product.fitment.map((item) => <span key={item}>{item}</span>) : <span>No model-specific listing yet. Share your vehicle with the studio for confirmation.</span>}<span>Exact variant, year and installation scope are confirmed before purchase.</span></div></details>
        </div>
      </div>
    </Modal>
  )
}
