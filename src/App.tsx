import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, CarFront, ChevronDown, LayoutGrid, Plus, Search, X } from 'lucide-react'
import craftImage from './assets/cartunez/craft.webp'
import { CabinStudio } from './components/CabinStudio'
import { CarShowcase } from './components/CarShowcase'
import { CartDrawer } from './components/CartDrawer'
import { CheckoutModal } from './components/CheckoutModal'
import { FitmentModal } from './components/FitmentModal'
import { Header } from './components/Header'
import { SiteFooter } from './components/SiteFooter'
import { ProductCard } from './components/ProductCard'
import { QuickView } from './components/QuickView'
import { SearchModal } from './components/SearchModal'
import { categories, categoryImages, formatPrice, getCategoryName, products as fallbackProducts } from './data/products'
import { services } from './data/services'
import { servicePath } from './data/sitePages'
import { useCart } from './hooks/useCart'
import { budgets, defaultFilters, indexCatalog, readCatalogFilters, searchCatalog, writeCatalogFilters, type CatalogFilters } from './lib/catalogDiscovery'
import { productMatchesVehicle, vehicleCatalog } from './lib/fitment'
import { fetchMagentoCatalog } from './lib/magento'
import type { Category, Product, SortOption, Vehicle } from './types'

import './storefront.css'
import './discovery.css'

function loadVehicle(): Vehicle | null {
  try {
    const saved = JSON.parse(localStorage.getItem('cartunez_vehicle') || 'null') as Vehicle | null
    if (saved && vehicleCatalog[saved.make]?.includes(saved.model) && /^\d{4}$/.test(saved.year)) return saved
  } catch {
    return null
  }
  return null
}

export default function App() {
  const cart = useCart()
  const [catalog, setCatalog] = useState<Product[]>(fallbackProducts)
  const [catalogMode, setCatalogMode] = useState<'connecting' | 'live' | 'offline'>('connecting')
  const [filters, setFilters] = useState(defaultFilters)
  const [restored, setRestored] = useState(false)
  const [visibleCount, setVisibleCount] = useState(8)
  const [quickProduct, setQuickProduct] = useState<Product | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [fitmentOpen, setFitmentOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [savedVehicle, setVehicle] = useState<Vehicle | null>(null)
  const { query, category, maxPrice, sort } = filters
  const vehicle = filters.vehicle ?? savedVehicle

  useEffect(() => {
    function restoreFilters() {
      setFilters(readCatalogFilters(window.location.search))
      setVisibleCount(8)
    }
    restoreFilters()
    setRestored(true)
    setVehicle(loadVehicle())
    window.addEventListener('popstate', restoreFilters)
    const fragment = window.location.hash.slice(1)
    const target = fragment ? document.getElementById(fragment) : null
    target?.scrollIntoView({ behavior: 'instant' })
    if (fragment === 'shop') target?.focus({ preventScroll: true })
    return () => window.removeEventListener('popstate', restoreFilters)
  }, [])

  useEffect(() => {
    if (!restored) return
    const persist = () => {
      const url = writeCatalogFilters(new URL(window.location.href), filters)
      if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url)
    }
    const timer = window.setTimeout(persist, 180)
    window.addEventListener('pagehide', persist)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pagehide', persist)
    }
  }, [filters, restored])

  useEffect(() => {
    let active = true
    fetchMagentoCatalog()
      .then((items) => {
        if (!active) return
        if (!items.length) {
          setCatalogMode('offline')
          return
        }
        setCatalog(items)
        setCatalogMode('live')
      })
      .catch(() => {
        if (active) setCatalogMode('offline')
      })
    return () => { active = false }
  }, [])

  const searchIndex = useMemo(() => indexCatalog(catalog), [catalog])
  const searchResults = useMemo(() => searchCatalog(searchIndex, query), [searchIndex, query])
  const filteredProducts = useMemo(() => {
    const sorted = searchResults.filter((product) =>
      (category === 'all' || product.category === category) &&
      (maxPrice === null || product.price <= maxPrice) &&
      (!filters.vehicle || productMatchesVehicle(product, filters.vehicle)),
    )
    if (sort === 'price-low') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') sorted.sort((a, b) => b.price - a.price)
    return sorted
  }, [searchResults, category, maxPrice, sort, filters.vehicle])

  const visibleProducts = filteredProducts.slice(0, visibleCount)

  function updateFilters(changes: Partial<CatalogFilters>) {
    setFilters((current) => ({ ...current, ...changes }))
    setVisibleCount(8)
  }

  function scrollToShop() {
    const shop = document.getElementById('shop')
    shop?.focus({ preventScroll: true })
    shop?.scrollIntoView({ block: 'start' })
  }

  function selectCategory(next: Category | 'all') {
    updateFilters({ category: next })
    scrollToShop()
  }

  function addToCart(product: Product, options: { finish?: string; size?: string; quantity?: number; price?: number } = {}) {
    cart.addItem(product, options)
    setCartOpen(true)
  }

  function viewVehicleMatches(next: Vehicle, showMatches: boolean) {
    setVehicle(next)
    try {
      localStorage.setItem('cartunez_vehicle', JSON.stringify(next))
    } catch {
      // The selection still works for this session when storage is unavailable.
    }
    setFitmentOpen(false)
    updateFilters({ vehicle: showMatches ? next : null })
    scrollToShop()
  }

  function resetFilters() {
    updateFilters({ ...defaultFilters, sort })
  }

  function openCheckout() {
    setCartOpen(false)
    setCheckoutOpen(true)
  }

  function shopFromEmpty() {
    setCartOpen(false)
    setCheckoutOpen(false)
    selectCategory('all')
  }

  const activeFilters: { label: string; remove: Partial<CatalogFilters> }[] = []
  if (query.trim()) activeFilters.push({ label: `“${query.trim()}”`, remove: { query: '' } })
  if (category !== 'all') activeFilters.push({ label: getCategoryName(category), remove: { category: 'all' } })
  if (maxPrice !== null) activeFilters.push({ label: `Up to ${formatPrice(maxPrice)}`, remove: { maxPrice: null } })
  if (filters.vehicle) activeFilters.push({ label: `Listings for ${filters.vehicle.make} ${filters.vehicle.model}`, remove: { vehicle: null } })

  return (
    <div className="app" id="top">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header onSearch={() => setSearchOpen(true)} onCart={() => setCartOpen(true)} />

      <main id="main">
        <CarShowcase onShop={() => selectCategory('all')} />

        <section className="store-catalog" id="shop" tabIndex={-1} aria-labelledby="shop-title">
          <noscript>
            <style>{'.store-catalog > .section-shell, .cover-showroom-button {display:none}'}</style>
            <div className="page-width"><h2>Shop accessories</h2><p>Open our online store to browse products and check out.</p><a className="button button-primary" href="https://shop.cartunez.in/">Open the Cartunez shop</a></div>
          </noscript>
          <div className="section-shell">
            <div className="catalog-heading">
              <h2 id="shop-title">Shop accessories</h2>
              <form className="catalog-search" role="search" aria-label="Accessory catalogue" onSubmit={(event) => event.preventDefault()}>
                <Search size={19} aria-hidden="true" />
                <input type="search" value={query} aria-label="Search the catalogue" placeholder="Product, vehicle or part number" onChange={(event) => updateFilters({ query: event.target.value })} />
              </form>
              <button className="vehicle-picker" onClick={() => setFitmentOpen(true)}>
                <CarFront size={19} />
                {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Choose your vehicle'}
                <ChevronDown size={15} />
              </button>
            </div>
            <div className="catalog-departments" id="categories" role="group" aria-label="Filter by category">
              <button className="department-choice" aria-pressed={category === 'all'} onClick={() => updateFilters({ category: 'all' })}>
                <span className="department-art all-departments"><LayoutGrid size={24} strokeWidth={1.5} /></span>
                <span>All products</span>
              </button>
              {categories.map((item) => (
                <button className="department-choice" key={item.id} aria-pressed={category === item.id} onClick={() => updateFilters({ category: item.id })}>
                  <span className="department-art"><img src={categoryImages[item.id]} alt="" loading="lazy" /></span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
            <div className="catalog-controls">
              <div className="catalog-results">
                <span role="status">{catalogMode === 'connecting' ? 'Updating catalogue…' : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'}`}</span>
              </div>
              <div className="catalog-selects">
                <label className="catalog-sort"><span>Budget</span>
                  <select aria-label="Maximum price" value={maxPrice ?? ''} onChange={(event) => updateFilters({ maxPrice: Number(event.target.value) || null })}>
                    <option value="">Any price</option>
                    {budgets.map((price) => <option key={price} value={price}>Up to {formatPrice(price)}</option>)}
                  </select>
                </label>
                <label className="catalog-sort"><span>Sort</span>
                  <select aria-label="Sort by" value={sort} onChange={(event) => updateFilters({ sort: event.target.value as SortOption })}>
                    <option value="featured">{query.trim() ? 'Relevance' : 'Featured'}</option>
                    <option value="price-low">Lowest price</option>
                    <option value="price-high">Highest price</option>
                  </select>
                </label>
              </div>
            </div>
            {activeFilters.length > 0 && <div className="catalog-active-filters" role="group" aria-label="Active filters">
              {activeFilters.map(({ label, remove }) => (
                <button key={Object.keys(remove)[0]} className="filter-remove" aria-label={`Remove filter ${label}`} onClick={() => updateFilters(remove)}>
                  <span>{label}</span> <X size={14} aria-hidden="true" />
                </button>
              ))}
              {activeFilters.length > 1 && <button className="catalog-clear" onClick={resetFilters}>Clear all</button>}
            </div>}
            {catalogMode === 'offline' && <p className="catalog-notice" role="status">Showing a saved selection. Prices and availability are checked at checkout.</p>}
            {visibleProducts.length ? (
              <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} onQuickView={setQuickProduct} onAdd={addToCart} />)}</div>
            ) : catalogMode !== 'connecting' && (
              <div className="catalog-empty">
                <h3>No products match this selection</h3>
                <p>{query.trim() ? 'Try a shorter product name or part number.' : 'Remove a filter to see more of the catalogue.'}</p>
                <button onClick={resetFilters}>View all products <ArrowRight size={16} /></button>
              </div>
            )}
            {visibleCount < filteredProducts.length && <div className="catalog-more"><span>Showing {visibleProducts.length} of {filteredProducts.length}</span><button onClick={() => setVisibleCount((count) => count + 8)}>Show more products <Plus size={16} /></button></div>}
          </div>
        </section>

        <section className="workshop-overview section-shell" id="services" aria-labelledby="services-title">
          <div className="workshop-photo" id="builds"><img src={craftImage} alt="Design study of leather trim being fitted by hand" loading="lazy" /></div>
          <div className="workshop-directory" id="craft">
            <h2 id="services-title"><a href="/services/">Workshop services</a></h2>
            <p>Plan your installation with our team on S.P. Road, Secunderabad.</p>
            <ul>{services.map((service) => (
              <li key={service.slug} id={['#bodykits', '#audio', '#performance'].includes(service.homeAnchor) ? service.homeAnchor.slice(1) : undefined}>
                <a href={servicePath(service.slug)}>{service.name}<ArrowUpRight size={17} /></a>
              </li>
            ))}</ul>
            <a className="button button-primary" id="standard" href="/enquire/">Request a quote <ArrowRight size={16} /></a>
          </div>
        </section>

        <CabinStudio onShop={() => selectCategory('interior')} />
      </main>

      <SiteFooter />

      <CartDrawer open={cartOpen} items={cart.items} subtotal={cart.subtotal} onClose={() => setCartOpen(false)} onQuantity={cart.updateQuantity} onRemove={cart.removeItem} onCheckout={openCheckout} onShop={shopFromEmpty} />
      <QuickView key={quickProduct?.id || 'quick-view'} product={quickProduct} onClose={() => setQuickProduct(null)} onAdd={addToCart} />
      {searchOpen && <SearchModal index={searchIndex} catalogMode={catalogMode} initialQuery={query} onClose={() => setSearchOpen(false)} onSearch={(nextQuery, product) => {
        updateFilters({ ...defaultFilters, query: nextQuery.trim() })
        setSearchOpen(false)
        scrollToShop()
        if (product) setQuickProduct(product)
      }} />}
      {fitmentOpen && <FitmentModal vehicle={vehicle} products={catalog} onClose={() => setFitmentOpen(false)} onApply={viewVehicleMatches} />}
      {checkoutOpen && <CheckoutModal items={cart.items} subtotal={cart.subtotal} onClose={() => setCheckoutOpen(false)} onComplete={(items) => { cart.removeOrderedItems(items); setCheckoutOpen(false) }} />}
    </div>
  )
}
