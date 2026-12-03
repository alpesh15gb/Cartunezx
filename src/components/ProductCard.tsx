import { useState } from 'react'
import { Armchair, ArrowRight, Camera, CarFront, Flashlight, Package, ShoppingCart, Speaker, SprayCan, Wrench } from 'lucide-react'
import { formatPrice, getCategoryName } from '../data/products'
import { getProductTypeFor } from '../lib/catalogTaxonomy'
import type { Product } from '../types'
import { ProductStock } from './ProductStock'
import '../product-display.css'

interface ProductCardProps {
  product: Product
  liveStock?: boolean
  detailsHref?: string
  onQuickView: (product: Product) => void
  onAdd: (product: Product) => void
}

const departmentIcons = {
  audio: Speaker, lighting: Flashlight, interior: Armchair, styling: Wrench,
  dashcams: Camera, 'car-care': SprayCan, accessories: Package,
}

export function ProductCard({ product, liveStock = false, detailsHref, onQuickView, onAdd }: ProductCardProps) {
  const [failedImage, setFailedImage] = useState('')
  const available = product.stockStatus !== 'OUT_OF_STOCK'
  const hasOptions = product.finishes.some((finish) => finish !== 'Standard') || Boolean(product.sizes?.length)
  const quickAdd = available && !hasOptions
  const action = !available ? 'View details' : hasOptions ? 'Choose options' : 'Add to cart'
  const DepartmentIcon = departmentIcons[product.category]
  const typeLabel = getProductTypeFor(product)?.label || getCategoryName(product.category)
  const href = detailsHref || `/shop/?sku=${encodeURIComponent(product.sku)}`
  const image = product.image && product.image !== failedImage ? product.image : undefined

  return (
    <article className="catalog-item part-tile" data-part-department={product.category} data-product-sku={product.sku}>
      <div className="part-tile-body">
        <div className="part-identifiers">
          <span className="part-type"><DepartmentIcon size={16} strokeWidth={1.7} aria-hidden="true" />{typeLabel}</span>
          <ProductStock status={product.stockStatus} live={liveStock} />
        </div>
        {image && <div className="part-photo"><img src={image} alt={product.name} loading="lazy" onError={() => setFailedImage(image)} /></div>}
        <h3 className="part-title">
          <a className="part-name" href={href} onClick={(event) => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            onQuickView(product)
          }}>{product.name}</a>
        </h3>
        <div className="part-reference">
          {product.brand && <span>{product.brand}</span>}
          <span className="part-sku">SKU {product.sku}</span>
        </div>
        {product.fitment.length > 0 && <p className="part-models">
          <CarFront size={15} aria-hidden="true" /> <span>Listed for {product.fitment[0]}{product.fitment.length > 1 ? ` +${product.fitment.length - 1}` : ''}</span>
        </p>}
      </div>
      <div className="part-tile-buy">
        <div className="part-price">
          <strong>{formatPrice(product.price)}</strong>
          {product.compareAt && product.compareAt > product.price ? <del>{formatPrice(product.compareAt)}</del> : null}
        </div>
        <button className="item-action part-action" onClick={() => quickAdd ? onAdd(product) : onQuickView(product)} aria-label={`${action}: ${product.name}`}>
          {quickAdd ? <ShoppingCart size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />} {action}
        </button>
      </div>
    </article>
  )
}
