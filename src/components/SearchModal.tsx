import { useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import { formatPrice } from '../data/products'
import { indexCatalog, searchCatalog } from '../lib/catalogDiscovery'
import type { Product } from '../types'
import { Modal } from './Modal'

interface SearchModalProps {
  index: ReturnType<typeof indexCatalog>
  catalogMode: 'connecting' | 'live' | 'offline'
  initialQuery: string
  onClose: () => void
  onSearch: (query: string, product?: Product) => void
}

export function SearchModal({ index, catalogMode, initialQuery, onClose, onSearch }: SearchModalProps) {
  const [query, setQuery] = useState(initialQuery)
  const matches = useMemo(() => searchCatalog(index, query), [index, query])
  const suggestions = matches.slice(0, 4)
  const hasQuery = Boolean(query.trim())
  const updating = catalogMode === 'connecting'
  const action = !hasQuery ? 'Browse all products' : updating ? 'Search the catalogue' : `View ${matches.length} ${matches.length === 1 ? 'result' : 'results'}`
  const resultStatus = updating ? 'Updating catalogue…' : hasQuery ? `${matches.length} matching ${matches.length === 1 ? 'product' : 'products'}` : 'From the catalogue'

  return (
    <Modal title="Search products" onClose={onClose} className="search-modal">
      <div className="search-modal-body">
        <form role="search" onSubmit={(event) => { event.preventDefault(); onSearch(query) }}>
          <label className="search-field">
            <Search size={20} aria-hidden="true" />
            <input data-dialog-autofocus type="search" aria-label="Search products" value={query}
              onChange={(event) => setQuery(event.target.value)} placeholder="Product, vehicle or part number" />
          </label>
          <div className="search-results">
            <div className="search-results-label" role="status">{resultStatus}</div>
            {suggestions.map((product) => (
              <button className="search-result" type="button" key={product.id} onClick={() => onSearch(query, product)}>
                {product.image && <span className="search-result-icon"><img src={product.image} alt="" /></span>}
                <span><strong>{product.name}</strong><small>{product.sku}</small></span>
                <b>{formatPrice(product.price)}</b><ArrowUpRight size={16} aria-hidden="true" />
              </button>
            ))}
            {!updating && !suggestions.length && <p className="no-results">Try a shorter name, the vehicle model or the part number.</p>}
          </div>
          {(updating || matches.length > 0) && <button className="button search-show-all" type="submit">{action}<ArrowRight size={16} /></button>}
        </form>
      </div>
    </Modal>
  )
}
