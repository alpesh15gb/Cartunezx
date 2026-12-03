import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Minus, Plus, Wrench } from 'lucide-react'
import { formatPrice } from '../data/products'
import { getMagentoProductUrl } from '../lib/magento'
import type { Product } from '../types'
import { Modal } from './Modal'
import { whatsappHref } from '../data/studio'
import '../purchase.css'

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
  const studioLink = whatsappHref(`Hi Cartunez, could you confirm availability and vehicle fit for ${product.name} (SKU ${product.sku})?`)

  return (
    <Modal title={product.name} eyebrow={product.tagline} onClose={onClose} wide={Boolean(product.image)} className="quick-view-modal">
      <div className="quick-view-layout">
        {product.image && <div className="quick-view-art">
          <img src={product.image} alt={product.name} />
        </div>}
        <div className="quick-view-details">
          <div className="quick-meta"><span className="quick-stock"><i className={available ? 'in-stock' : ''} />{available ? 'Available to order' : 'Currently out of stock'}</span><span>SKU {product.sku}</span></div>
          <div className="quick-price">{formatPrice(product.price)} {product.compareAt && <del>{formatPrice(product.compareAt)}</del>}</div>
          <p className="quick-description">{product.description}</p>
          {hasOptions && (
            <div className="option-group">
              <div className="option-label"><span>Finish</span><strong>{finish}</strong></div>
              <div className="finish-options">
                {product.finishes.map((option) => <button key={option} className={finish === option ? 'selected' : ''} onClick={() => setFinish(option)} aria-pressed={finish === option}>{option}</button>)}
              </div>
            </div>
          )}
          {product.sizes && (
            <div className="option-group">
              <div className="option-label"><span>Size</span><small>Select your preferred option</small></div>
              <div className="size-options">{product.sizes.map((option) => <button key={option} className={size === option ? 'selected' : ''} onClick={() => setSize(option)} aria-pressed={size === option}>{option}</button>)}</div>
            </div>
          )}
          {available ? <div className="quick-purchase">
            <div className="quantity-control large"><button disabled={quantity === 1} onClick={() => setQuantity((value) => value - 1)} aria-label="Decrease quantity"><Minus size={15} /></button><span>{quantity}</span><button onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity"><Plus size={15} /></button></div>
            <button className="button button-primary" onClick={() => { onAdd(product, { finish, size, quantity }); onClose() }}>Add to cart <ArrowRight size={17} /></button>
          </div> : <a className="button button-primary" href={studioLink} target="_blank" rel="noreferrer">Ask about availability <ArrowUpRight size={16} /></a>}
          <details className="fitment-details"><summary><Wrench size={15} /> Vehicle compatibility</summary><div>
            {product.fitment.length > 0 && <span>Models mentioned in this listing: {product.fitment.join(', ')}.</span>}
            <span>Check the fit for your model, year and variant with the workshop.</span>
            <a href={studioLink} target="_blank" rel="noreferrer">Ask the fitment team <ArrowUpRight size={14} /></a>
          </div></details>
          <a className="product-listing-link" href={getMagentoProductUrl(product)} target="_blank" rel="noreferrer">Full product listing <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </Modal>
  )
}
