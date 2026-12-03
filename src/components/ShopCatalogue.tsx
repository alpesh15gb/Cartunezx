import { useMemo, useState, type MouseEvent } from 'react'
import { ArrowRight, CarFront, Check, ChevronDown, ChevronRight, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { categories, categoryImages, formatPrice, getCategoryName } from '../data/products'
import { budgets, defaultFilters, writeCatalogFilters, type CatalogFilters } from '../lib/catalogDiscovery'
import { getProductType, getProductTypes, matchesProductType } from '../lib/catalogTaxonomy'
import { productMatchesVehicle } from '../lib/fitment'
import type { Category, Product, SortOption, Vehicle } from '../types'
import { ProductCard } from './ProductCard'
import shopArtwork from '../assets/cartunez/shop-workbench.webp'
import '../shop.css'

export function shopHref(filters: CatalogFilters, fragment = '') {
  const url = writeCatalogFilters(new URL('https://cartunez.in/shop/'), filters)
  return url.pathname + url.search + fragment
}

function ordinaryClick(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0 && !event.altKey && !event.metaKey && !event.ctrlKey && !event.shiftKey
}

interface DepartmentsProps {
  filters?: CatalogFilters
  onSelect?: (category: Category) => void
}

export function ShopDepartments({ filters = defaultFilters, onSelect }: DepartmentsProps) {
  return <section className="shop-departments" id="categories" aria-labelledby="departments-title">
    <div className="shop-section-heading">
      <h2 id="departments-title">Shop by category</h2>
      {!onSelect && <a className="shop-text-link" href="/shop/">View all accessories <ArrowRight size={16} /></a>}
    </div>
    <div className="shop-category-rail">
      {categories.map(({ id, name }) => <a key={id} className="shop-category"
        aria-current={filters.category === id ? 'true' : undefined}
        href={shopHref({ ...filters, category: id, productType: null, query: '' }, '#products')}
        onClick={(event) => {
          if (onSelect && ordinaryClick(event)) {
            event.preventDefault()
            onSelect(id)
          }
        }}>
        <span className="shop-category-image"><img src={categoryImages[id]} width={176} height={176} loading="lazy" alt="" /></span>
        <span className="shop-category-name">{name}<ChevronRight size={14} aria-hidden="true" /></span>
      </a>)}
    </div>
  </section>
}

interface ShopCatalogueProps {
  catalogMode: 'connecting' | 'live' | 'offline'
  filters: CatalogFilters
  searchResults: Product[]
  vehicle: Vehicle | null
  visibleCount: number
  updateFilters: (changes: Partial<CatalogFilters>, push?: boolean) => void
  showMore: () => void
  onVehicle: () => void
  onQuickView: (product: Product) => void
  onAdd: (product: Product) => void
  missingSku: string | null
  onDismissSku: () => void
}

export function focusProducts() {
  const results = document.getElementById('products')
  results?.focus({ preventScroll: true })
  results?.scrollIntoView({ block: 'start' })
}

export function ShopCatalogue({ catalogMode, filters, searchResults, vehicle, visibleCount, updateFilters, showMore, onVehicle, onQuickView, onAdd, missingSku, onDismissSku }: ShopCatalogueProps) {
  const { category, maxPrice, productType, query, sort } = filters
  const [filtersOpen, setFiltersOpen] = useState(false)
  const scope = useMemo(() => searchResults.filter(p =>
    (!filters.vehicle || productMatchesVehicle(p, filters.vehicle)) && (maxPrice === null || p.price <= maxPrice)
  ), [searchResults, filters.vehicle, maxPrice])
  const types = useMemo(() => getProductTypes(scope, category), [scope, category])
  const filtered = useMemo(() => {
    const list = scope.filter(p => (category === 'all' || p.category === category) && matchesProductType(p, productType))
    if (sort === 'price-low') list.sort((a,b) => a.price - b.price)
    if (sort === 'price-high') list.sort((a,b) => b.price - a.price)
    return list
  }, [scope, category, productType, sort])
  const visible = filtered.slice(0, visibleCount)
  const currentType = productType ? getProductType(productType) : undefined
  const shortcuts = category === 'all'
    ? ['speakers', 'fog-lights', 'dash-cameras', 'armrests'].flatMap(id => types.filter(item => item.id === id))
    : types.slice(0, 4)
  const chips: { label: string; remove: Partial<CatalogFilters> }[] = []
  if (query.trim()) chips.push({ label: query.trim(), remove: { query: '' } })
  if (category !== 'all') chips.push({ label: getCategoryName(category), remove: { category: 'all' } })
  if (currentType) chips.push({ label: currentType.label, remove: { productType: null } })
  if (maxPrice !== null) chips.push({ label: `Up to ${formatPrice(maxPrice)}`, remove: { maxPrice: null } })
  if (filters.vehicle) chips.push({ label: `${filters.vehicle.make} ${filters.vehicle.model}`, remove: { vehicle: null } })
  const groupName = currentType?.label ?? (category === 'all' ? 'All accessories' : getCategoryName(category))
  const resultCount = `${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`
  const heading = query.trim() ? `Results for “${query.trim()}”` : groupName
  const baseLink = shopHref(filters)
  const clear = () => updateFilters({ ...defaultFilters, sort })

  return <article className="parts-shop" id="shop" tabIndex={-1} aria-labelledby="shop-title">
    <noscript><p className="shop-noscript section-shell">For product search, vehicle selection and checkout, <a href="https://shop.cartunez.in/">open the Cartunez online store</a>.</p></noscript>
    <div className="shop-mast">
      <img className="shop-mast-image" src={shopArtwork} width="1440" height="533" alt="" fetchPriority="high" />
      <div className="section-shell shop-mast-content">
        <nav className="shop-crumbs" aria-label="Breadcrumb"><a href="/">Cartunez</a><ChevronRight size={13} aria-hidden="true"/><span aria-current="page">Shop</span></nav>
        <h1 id="shop-title">Car accessories</h1>
        <div className="shop-find">
          <form role="search" action="/shop/#products" aria-label="Parts catalogue" className="shop-query"
            onSubmit={event => { event.preventDefault(); focusProducts() }}>
            <Search size={20} aria-hidden="true"/>
            <input type="search" name="q" aria-label="Search the catalogue" value={query} placeholder="Part name, number or car"
              onChange={event => updateFilters({ query: event.target.value })} />
            <button type="submit" aria-label="Search accessories">Search</button>
          </form>
          <button type="button" className="shop-garage" onClick={onVehicle}>
            <CarFront size={21} aria-hidden="true" />
            <span>{vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Choose your vehicle'}</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
    <div className="section-shell shop-content">
      <ShopDepartments filters={filters} onSelect={next => {
        updateFilters({ category: next, productType: null, query: '' }, true)
        focusProducts()
      }}/>
      <div className="parts-results" id="products" tabIndex={-1}>
        <div className="results-mobile-tools">
          <button type="button" aria-expanded={filtersOpen} aria-controls="parts-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={17} aria-hidden="true" /> Filters{chips.length > 0 ? ` (${chips.length})` : ''}<ChevronDown size={15} aria-hidden="true"/>
          </button>
        </div>
        <aside id="parts-filters" aria-label="Product filters" className={filtersOpen ? 'parts-filters is-open' : 'parts-filters'}>
          <h2><SlidersHorizontal size={18} aria-hidden="true"/>Filters</h2>
          <label className="parts-select">Category
            <select value={category} onChange={event => updateFilters({ category: event.target.value as CatalogFilters['category'], productType: null })}>
              <option value="all">All categories</option>
              {categories.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="parts-select">Product type
            <select value={productType ?? ''} onChange={event => updateFilters({ productType: event.target.value || null })}>
              <option value="">All types</option>
              {currentType && !types.some(item => item.id === currentType.id) && <option value={currentType.id}>{currentType.label} (0)</option>}
              {types.map(item => <option value={item.id} key={item.id}>{item.label} ({item.count})</option>)}
            </select>
          </label>
          <fieldset className="parts-budget"><legend>Budget</legend>
            {[null, ...budgets].map(amount => <label key={amount ?? 'any'}>
              <input type="radio" name="shop-budget" checked={maxPrice === amount} onChange={() => updateFilters({ maxPrice: amount })}/>
              {amount === null ? 'Any price' : `Up to ${formatPrice(amount)}`}
            </label>)}
          </fieldset>
          <button type="button" className="parts-apply" onClick={() => { setFiltersOpen(false); focusProducts() }}>
            Show results <Check size={16} aria-hidden="true"/>
          </button>
        </aside>
        <section className="parts-list" aria-labelledby="results-title">
          <div className="parts-list-heading">
            <div><h2 id="results-title">{heading}</h2><span className="parts-count" role="status">{catalogMode === 'connecting' ? 'Updating catalogue…' : resultCount}</span></div>
            <label className="parts-sort"><span>Sort by</span>
              <select aria-label="Sort by" value={sort} onChange={event => updateFilters({ sort: event.target.value as SortOption })}>
                <option value="featured">{query.trim() ? 'Relevance' : 'Featured'}</option>
                <option value="price-low">Lowest price</option><option value="price-high">Highest price</option>
              </select>
            </label>
          </div>
          {!productType && !query.trim() && shortcuts.length > 0 && <nav className="type-shortcuts" aria-label="Browse product types">
            {shortcuts.map(item => <a key={item.id} href={shopHref({ ...filters, productType: item.id }, '#products')}
              onClick={event => {
                if (!ordinaryClick(event)) return
                event.preventDefault()
                updateFilters({ productType: item.id }, true)
                focusProducts()
              }}>{item.label}<ChevronRight size={13} aria-hidden="true" /></a>)}
          </nav>}
          {chips.length > 0 && <div className="parts-chips" role="group" aria-label="Active filters">
            {chips.map(({label,remove}) => <button key={Object.keys(remove)[0]} aria-label={`Remove filter ${label}`} onClick={() => updateFilters(remove)}>{label}<X size={14} aria-hidden="true"/></button>)}
            {chips.length > 1 && <button className="parts-clear" onClick={clear}>Clear all</button>}
          </div>}
          {catalogMode === 'offline' && <p className="catalog-notice" role="status">Showing saved products. Prices and availability are checked at checkout.</p>}
          {missingSku && <p className="shop-missing" role="status">Part {missingSku} is unavailable in this catalogue. <button type="button" onClick={onDismissSku}>Dismiss</button></p>}
          {visible.length > 0 ? <div className="shop-product-grid">
            {visible.map(product => <ProductCard key={product.id} product={product} liveStock={catalogMode === 'live'} detailsHref={`${baseLink}${baseLink.includes('?') ? '&' : '?'}sku=${encodeURIComponent(product.sku)}`}
              onQuickView={onQuickView} onAdd={onAdd}/>)}
          </div> : catalogMode !== 'connecting' && <div className="shop-empty">
            <Search size={30} aria-hidden="true"/><h3>No matching accessories</h3><p>Try another part number or remove a filter.</p>
            <button type="button" onClick={clear}>View all accessories <ArrowRight size={16}/></button>
          </div>}
          {visible.length < filtered.length && <div className="parts-more"><span>Showing {visible.length} of {filtered.length}</span>
            <button onClick={showMore}>Show more products <Plus size={16}/></button>
          </div>}
        </section>
      </div>
    </div>
  </article>
}
