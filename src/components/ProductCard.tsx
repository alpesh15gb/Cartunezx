import { useState } from 'react'
import { Heart, Plus, Star } from 'lucide-react'
import { finishColors, formatPrice, getProductImage } from '../data/products'
import type { Product } from '../types'

interface ProductCardProps {
  product: Product
  onQuickView: (product: Product) => void
  onAdd: (product: Product) => void
}

export function ProductCard({ product, onQuickView, onAdd }: ProductCardProps) {
  const [saved, setSaved] = useState(false)
  const [finish, setFinish] = useState(product.finishes[0])
  const discount = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0
  const hasOptions = product.finishes.some((option) => option !== 'Standard')
  const available = product.stockStatus !== 'OUT_OF_STOCK'

  return (
    <article className="product-card" data-product-sku={product.sku}>
      <div className="product-media">
        <button className="product-visual" onClick={() => onQuickView(product)} aria-label={`View ${product.name}`}>
          <img src={getProductImage(product)} alt={product.image ? product.name : `${product.name} — category visual`} loading="lazy" />
        </button>
        {!product.image && <span className="category-visual-label">CATEGORY VISUAL</span>}
        {product.badge && <span className={`product-badge ${discount ? 'sale' : ''}`}>{product.badge}</span>}
        {discount > 0 && <span className="discount-badge">−{discount}%</span>}
        <button className={`wishlist-button ${saved ? 'saved' : ''}`} onClick={() => setSaved((value) => !value)} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} aria-pressed={saved}>
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button className="quick-view-button" onClick={() => onQuickView(product)}>View details</button>
      </div>
      <div className="product-info">
        <div className="product-kicker">
          <span>{product.brand || product.tagline}</span>
          {product.reviews > 0 && <span className="rating"><Star size={12} fill="currentColor" /> {product.rating.toFixed(1)} <small>({product.reviews})</small></span>}
          {!available && <span className="stock-note">Check availability</span>}
        </div>
        <button className="product-title" onClick={() => onQuickView(product)}>{product.name}</button>
        <div className="product-bottom">
          <div className="product-price">{formatPrice(product.price)} {product.compareAt && <del>{formatPrice(product.compareAt)}</del>}</div>
          {hasOptions && (
            <div className="card-swatches" aria-label={`${product.name} finishes`}>
              {product.finishes.slice(0, 3).map((option) => (
                <button key={option} className={finish === option ? 'selected' : ''} style={{ '--swatch': finishColors[option] || '#777' } as React.CSSProperties} onClick={() => setFinish(option)} aria-label={option} title={option} aria-pressed={finish === option} />
              ))}
            </div>
          )}
          <button className="quick-add" onClick={() => available ? onAdd(product) : onQuickView(product)} aria-label={available ? `Add ${product.name} to cart` : `Check availability for ${product.name}`}><Plus size={18} /><span>{available ? 'Add' : 'View'}</span></button>
        </div>
      </div>
    </article>
  )
}
