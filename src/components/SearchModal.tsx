import { useMemo, useState } from 'react'
import { ArrowUpRight, Search } from 'lucide-react'
import { categories, formatPrice, getProductImage } from '../data/products'
import type { Category, Product } from '../types'
import { Modal } from './Modal'

interface SearchModalProps {
  products: Product[]
  onClose: () => void
  onProduct: (product: Product) => void
  onCategory: (category: Category) => void
}

export function SearchModal({ products, onClose, onProduct, onCategory }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return products.slice(0, 4)
    return products.filter((product) => `${product.name} ${product.brand || ''} ${product.category} ${product.tagline} ${product.fitment.join(' ')}`.toLowerCase().includes(normalized)).slice(0, 8)
  }, [products, query])

  return (
    <Modal title="Search Cartunez." eyebrow="Find your next upgrade" onClose={onClose} className="search-modal">
      <div className="search-modal-body">
        <label className="search-field"><Search size={20} /><input autoFocus aria-label="Search products" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, brands or your vehicle…" /><kbd>ESC</kbd></label>
        {!query && <div className="popular-searches"><span>Popular:</span>{['JBL', 'Tiago', 'LED', 'Fronx'].map((term) => <button key={term} onClick={() => setQuery(term)}>{term}</button>)}</div>}
        <div className="search-results">
          <div className="search-results-label">{query ? `${results.length} matching products` : 'From the catalogue'}</div>
          {results.length ? results.map((product) => (
            <button className="search-result" key={product.id} onClick={() => { onClose(); onProduct(product) }}>
              <span className="search-result-icon"><img src={getProductImage(product)} alt="" /></span>
              <span><strong>{product.name}</strong><small>{product.tagline}</small></span>
              <b>{formatPrice(product.price)}</b><ArrowUpRight size={16} />
            </button>
          )) : <div className="no-results">No products found. Try a brand, department or vehicle name.<button onClick={() => setQuery('')}>Clear search</button></div>}
        </div>
        <div className="search-categories">{categories.map((category) => <button key={category.id} onClick={() => { onClose(); onCategory(category.id) }}>{category.name} <ArrowUpRight size={13} /></button>)}</div>
      </div>
    </Modal>
  )
}
