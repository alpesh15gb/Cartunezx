import { useState } from 'react'
import { ArrowUpRight, CarFront, ChevronDown, Minus, Plus, ShoppingCart } from 'lucide-react'
import { formatPrice, getCategoryName } from '../data/products'
import { whatsappHref } from '../data/studio'
import { getProductTypeFor } from '../lib/catalogTaxonomy'
import { productMatchesVehicle } from '../lib/fitment'
import { getMagentoProductUrl } from '../lib/magento'
import type { Product, Vehicle } from '../types'
import { Modal } from './Modal'
import { ProductStock } from './ProductStock'
import '../purchase.css'

interface QuickViewProps {
  product: Product | null
  vehicle?: Vehicle | null
  liveStock?: boolean
  onClose: () => void
  onAdd: (product: Product, options: { finish: string; size?: string; quantity: number }) => void
}

export function QuickView({ product, vehicle, liveStock = false, onClose, onAdd }: QuickViewProps) {
  const [finish, setFinish] = useState(product?.finishes[0] || 'Standard')
  const [size, setSize] = useState(product?.sizes?.[0])
  const [quantity, setQuantity] = useState(1)
  const [failedImage, setFailedImage] = useState('')

  if (!product) return null
  const hasFinishes = product.finishes.some((option) => option !== 'Standard')
  const available = product.stockStatus !== 'OUT_OF_STOCK'
  const selectedCar = vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : ''
  const matchesModel = vehicle && productMatchesVehicle(product, vehicle)
  const studioLink = whatsappHref(`Hi Cartunez, could you confirm availability and fit for ${product.name} (SKU ${product.sku})${selectedCar ? ` for my ${selectedCar}` : ''}?`)
  const typeLabel = getProductTypeFor(product)?.label
  const department = getCategoryName(product.category)
  const image = product.image && product.image !== failedImage ? product.image : undefined

  return (
    <Modal title={product.name} eyebrow={typeLabel && typeLabel !== department ? `${department} / ${typeLabel}` : department} onClose={onClose} wide={Boolean(image)} className="quick-view-modal part-dialog">
      <div className="quick-view-layout">
        {image && <div className="quick-view-art part-detail-photo">
          <img src={image} alt={product.name} onError={() => setFailedImage(image)} />
        </div>}
        <div className="quick-view-details part-sheet">
          <div className="part-summary">
            <div className="part-price"><strong>{formatPrice(product.price)}</strong>
              {product.compareAt && product.compareAt > product.price ? <del>{formatPrice(product.compareAt)}</del> : null}
            </div>
            <ProductStock status={product.stockStatus} live={liveStock} />
          </div>
          <div className="part-reference">
            {product.brand && <span>{product.brand}</span>}
            <span className="part-sku">SKU {product.sku}</span>
            {product.reviews > 0 && <span>{product.reviews} {product.reviews === 1 ? 'review' : 'reviews'}</span>}
          </div>
          <section className="part-fitment">
            <CarFront aria-hidden="true" size={22} strokeWidth={1.7} />
            <div>
              <h3>{selectedCar ? `Check fit for your ${selectedCar}` : 'Vehicle compatibility'}</h3>
              {product.fitment.length > 0 && <p><strong>Models in this listing</strong> {product.fitment.join(', ')}</p>}
              <p>{matchesModel ? 'The workshop can confirm your model year and variant before you order.'
                : selectedCar ? 'Ask the workshop to check this part against your vehicle and variant.'
                : 'Confirm your model year and variant with the workshop before ordering.'}</p>
              <a href={studioLink} target="_blank" rel="noreferrer">Ask about fit <ArrowUpRight size={14} aria-hidden="true" /></a>
            </div>
          </section>
          {hasFinishes && (
            <div className="option-group">
              <div className="option-label"><span>Finish</span><strong>{finish}</strong></div>
              <div className="finish-options">
                {product.finishes.map((option) => <button key={option} className={finish === option ? 'selected' : ''} onClick={() => setFinish(option)} aria-pressed={finish === option}>{option}</button>)}
              </div>
            </div>
          )}
          {Boolean(product.sizes?.length) && (
            <div className="option-group">
              <div className="option-label"><span>Size</span><strong>{size}</strong></div>
              <div className="size-options">{product.sizes?.map((option) => <button key={option} className={size === option ? 'selected' : ''} onClick={() => setSize(option)} aria-pressed={size === option}>{option}</button>)}</div>
            </div>
          )}
          {available ? <div className="quick-purchase part-order">
            <div className="quantity-control large"><button disabled={quantity === 1} onClick={() => setQuantity((value) => value - 1)} aria-label="Decrease quantity"><Minus size={15} /></button><span aria-live="polite">{quantity}</span><button onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity"><Plus size={15} /></button></div>
            <button className="button button-primary" onClick={() => { onAdd(product, { finish, size, quantity }); onClose() }}><ShoppingCart size={16} aria-hidden="true" /> Add to cart</button>
          </div> : <a className="button button-primary part-availability" href={studioLink} target="_blank" rel="noreferrer">Ask about availability <ArrowUpRight size={16} aria-hidden="true" /></a>}
          {product.description && <details className="part-description">
            <summary>Product description <ChevronDown size={17} aria-hidden="true" /></summary>
            <p>{product.description}</p>
          </details>}
          <a className="product-listing-link" href={getMagentoProductUrl(product)} target="_blank" rel="noreferrer">Full product listing <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </div>
    </Modal>
  )
}
