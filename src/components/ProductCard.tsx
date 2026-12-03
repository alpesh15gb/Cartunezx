import { useState } from 'react'
import { ArrowRight, Plus, Star } from 'lucide-react'
import { formatPrice, getCategoryName } from '../data/products'
import type { Product } from '../types'

interface ProductCardProps {
  product: Product
  onQuickView: (product: Product) => void
  onAdd: (product: Product) => void
}

export function ProductCard({ product, onQuickView, onAdd }: ProductCardProps) {
  const [failedImage, setFailedImage] = useState('')
  const available = product.stockStatus !== 'OUT_OF_STOCK'
  const hasOptions = product.finishes.some((finish) => finish !== 'Standard') || Boolean(product.sizes?.length)
  const quickAdd = available && !hasOptions
  const action = !available ? 'View details' : hasOptions ? 'Choose options' : 'Add to cart'

  return (
    <article className="catalog-item product-card" data-product-sku={product.sku}>
      {product.image && product.image !== failedImage && <button className="item-thumbnail" onClick={() => onQuickView(product)} aria-label={`View ${product.name}`}>
        <img src={product.image} alt="" loading="lazy" onError={() => setFailedImage(product.image!)} />
      </button>}
      <div className="item-details">
        <div className="item-meta">
          <span className="item-category">{product.brand || getCategoryName(product.category)}</span>
          <span className="item-sku" aria-label={`Part number ${product.sku}`}>{product.sku}</span>
        </div>
        <h3><button onClick={() => onQuickView(product)}>{product.name}</button></h3>
        {product.reviews > 0 && <span className="item-rating"><Star size={12} /> {product.rating.toFixed(1)} ({product.reviews})</span>}
        {!available && <span className="item-stock">Out of stock</span>}
      </div>
      <div className="item-purchase">
        <div className="item-price">
          <strong>{formatPrice(product.price)}</strong>
          {product.compareAt && product.compareAt > product.price ? <del>{formatPrice(product.compareAt)}</del> : null}
        </div>
        <button className="item-action" onClick={() => quickAdd ? onAdd(product) : onQuickView(product)} aria-label={`${action}: ${product.name}`}>
          {quickAdd ? <Plus size={15} /> : <ArrowRight size={15} />} {action}
        </button>
      </div>
    </article>
  )
}
