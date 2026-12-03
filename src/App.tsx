import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import craftImage from './assets/cartunez/craft.webp'
import { CabinStudio } from './components/CabinStudio'
import { CarShowcase } from './components/CarShowcase'
import { CartDrawer } from './components/CartDrawer'
import { CheckoutModal } from './components/CheckoutModal'
import { FitmentModal } from './components/FitmentModal'
import { Header } from './components/Header'
import { SiteFooter } from './components/SiteFooter'
import { ShopCatalogue, ShopDepartments, focusProducts } from './components/ShopCatalogue'
import { QuickView } from './components/QuickView'
import { SearchModal } from './components/SearchModal'
import { products as fallbackProducts } from './data/products'
import { services } from './data/services'
import { servicePath } from './data/sitePages'
import { useCart } from './hooks/useCart'
import { defaultFilters, indexCatalog, readCatalogFilters, searchCatalog, writeCatalogFilters, type CatalogFilters } from './lib/catalogDiscovery'
import { vehicleCatalog } from './lib/fitment'
import { fetchMagentoCatalog } from './lib/magento'
import type { Product, Vehicle } from './types'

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

export default function App({ shopPage = false }: { shopPage?: boolean }) {
  const cart = useCart()
  const [catalog, setCatalog] = useState<Product[]>(fallbackProducts)
  const [catalogMode, setCatalogMode] = useState<'connecting' | 'live' | 'offline'>('connecting')
  const [filters, setFilters] = useState(defaultFilters)
  const [visibleCount, setVisibleCount] = useState(12)
  const [sku, setSku] = useState<string | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [fitmentOpen, setFitmentOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [savedVehicle, setVehicle] = useState<Vehicle | null>(null)
  const vehicle = filters.vehicle ?? savedVehicle
  const quickProduct = sku ? catalog.find(item => item.sku.toLowerCase() === sku.toLowerCase()) ?? null : null

  useEffect(() => {
    function restoreLocation() {
      setFilters(readCatalogFilters(window.location.search))
      setSku(new URLSearchParams(window.location.search).get('sku'))
    }
    restoreLocation()
    setVehicle(loadVehicle())
    window.addEventListener('popstate', restoreLocation)
    const fragment = window.location.hash.slice(1)
    document.getElementById(fragment)?.scrollIntoView({ behavior: 'instant' })
    return () => window.removeEventListener('popstate', restoreLocation)
  }, [])

  useEffect(() => {
    if (!shopPage) return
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
  }, [shopPage])

  const searchIndex = useMemo(() => indexCatalog(catalog), [catalog])
  const searchResults = useMemo(() => searchCatalog(searchIndex, filters.query), [searchIndex, filters.query])

  function updateFilters(changes: Partial<CatalogFilters>, push = false) {
    const next = { ...filters, ...changes }
    const url = writeCatalogFilters(new URL(window.location.href), next)
    if (push) url.hash = 'products'
    if (url.href !== window.location.href) {
      if (push) window.history.pushState(null, '', url)
      else window.history.replaceState(window.history.state, '', url)
    }
    setFilters(next)
    setVisibleCount(12)
  }

  function openProduct(product: Product) {
    const url = new URL(window.location.href)
    if (url.searchParams.get('sku') !== product.sku) {
      url.searchParams.set('sku', product.sku)
      window.history.pushState({ cartunezProduct: true }, '', url)
    }
    setSku(product.sku)
  }

  function closeProduct() {
    setSku(null)
    if (window.history.state?.cartunezProduct) {
      window.history.back()
    } else {
      const url = new URL(window.location.href)
      url.searchParams.delete('sku')
      window.history.replaceState(window.history.state, '', url)
    }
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
    focusProducts()
  }

  function openCheckout() {
    setCartOpen(false)
    setCheckoutOpen(true)
  }

  function shopFromEmpty() {
    setCartOpen(false)
    setCheckoutOpen(false)
    if (!shopPage) window.location.assign('/shop/')
    else {
      updateFilters(defaultFilters)
      focusProducts()
    }
  }

  return (
    <div className="app" id="top">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header page={shopPage ? 'shop' : undefined} onSearch={shopPage ? () => setSearchOpen(true) : undefined} onCart={() => setCartOpen(true)} />
      <main id="main">
        {shopPage ? <ShopCatalogue filters={filters} searchResults={searchResults} catalogMode={catalogMode} vehicle={vehicle}
          visibleCount={visibleCount} updateFilters={updateFilters} showMore={() => setVisibleCount(count => count + 12)}
          onVehicle={() => setFitmentOpen(true)} onQuickView={openProduct} onAdd={addToCart}
          missingSku={catalogMode !== 'connecting' && !quickProduct ? sku : null} onDismissSku={closeProduct} /> : <>
          <CarShowcase />
          <div className="home-categories" id="shop"><div className="section-shell"><ShopDepartments /></div></div>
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

          <CabinStudio />
        </>}
      </main>
      <SiteFooter />

      <CartDrawer open={cartOpen} items={cart.items} subtotal={cart.subtotal} onClose={() => setCartOpen(false)} onQuantity={cart.updateQuantity} onRemove={cart.removeItem} onCheckout={openCheckout} onShop={shopFromEmpty} />
      <QuickView key={quickProduct?.id || 'quick-view'} product={quickProduct} onClose={closeProduct} onAdd={addToCart} vehicle={vehicle} liveStock={catalogMode === 'live'} />
      {searchOpen && <SearchModal index={searchIndex} catalogMode={catalogMode} initialQuery={filters.query} onClose={() => setSearchOpen(false)} onSearch={(nextQuery, product) => {
        updateFilters({ ...defaultFilters, query: nextQuery.trim() })
        setSearchOpen(false)
        if (product) openProduct(product)
        else focusProducts()
      }} />}
      {fitmentOpen && <FitmentModal vehicle={vehicle} products={catalog} onClose={() => setFitmentOpen(false)} onApply={viewVehicleMatches} />}
      {checkoutOpen && <CheckoutModal items={cart.items} subtotal={cart.subtotal} onClose={() => setCheckoutOpen(false)} onComplete={(items) => { cart.removeOrderedItems(items); setCheckoutOpen(false) }} />}
    </div>
  )
}
