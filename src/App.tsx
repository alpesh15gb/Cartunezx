import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  Check,
  ChevronDown,
  CircleGauge,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react'
import aeroImage from './assets/cartunez/aero.webp'
import audioImage from './assets/cartunez/audio.webp'
import closingImage from './assets/cartunez/closing.webp'
import craftImage from './assets/cartunez/craft.webp'
import interiorImage from './assets/cartunez/interior.webp'
import performanceImage from './assets/cartunez/performance.webp'
import profileImage from './assets/cartunez/profile.webp'
import stitchImage from './assets/cartunez/stitch.webp'
import utilityImage from './assets/cartunez/utility.webp'
import { CabinStudio } from './components/CabinStudio'
import { CarShowcase } from './components/CarShowcase'
import { CartDrawer } from './components/CartDrawer'
import { CheckoutModal } from './components/CheckoutModal'
import { FitmentModal } from './components/FitmentModal'
import { Header } from './components/Header'
import { Logo } from './components/Logo'
import { ProductCard } from './components/ProductCard'
import { QuickView } from './components/QuickView'
import { SearchModal } from './components/SearchModal'
import { categories, categoryImages, formatPrice, products as fallbackProducts } from './data/products'
import { useCart } from './hooks/useCart'
import { productMatchesVehicle, vehicleCatalog } from './lib/fitment'
import { fetchMagentoCatalog } from './lib/magento'
import type { Category, Product, SortOption, Vehicle } from './types'

const defaultVehicle: Vehicle = { make: 'Hyundai', model: 'Creta', year: '2023' }

const directions: { number: string; title: string; subtitle: string; image: string; category: Category }[] = [
  { number: '01', title: 'Body & stance', subtitle: 'PRESENCE / PROPORTION / PERSONALITY', image: profileImage, category: 'styling' },
  { number: '02', title: 'Cabin & comfort', subtitle: 'TEXTURE / COVERAGE / ATMOSPHERE', image: interiorImage, category: 'interior' },
  { number: '03', title: 'Sound & technology', subtitle: 'NAVIGATION / CONNECTION / SOUND', image: audioImage, category: 'audio' },
  { number: '04', title: 'Performance & utility', subtitle: 'LIGHTING / PURPOSE / EVERYDAY USE', image: utilityImage, category: 'accessories' },
]

const services = [
  { number: '01', name: 'Car interiors & seat covers', url: 'https://cartunez.in/services/car-interiors-seat-covers/' },
  { number: '02', name: 'Body kits & conversions', url: 'https://cartunez.in/services/body-kits-conversions/' },
  { number: '03', name: 'Pioneer infotainment & car audio', url: 'https://cartunez.in/services/pioneer-infotainment-car-audio/' },
  { number: '04', name: 'Custom-fit car floor mats', url: 'https://cartunez.in/services/car-floor-mats/' },
  { number: '05', name: 'Ambient car lighting', url: 'https://cartunez.in/services/ambient-car-lighting/' },
  { number: '06', name: 'Performance & utility accessories', url: 'https://cartunez.in/services/performance-utility/' },
]

function loadVehicle(): Vehicle {
  try {
    const saved = JSON.parse(localStorage.getItem('cartunez_vehicle') || 'null') as Vehicle | null
    if (saved && vehicleCatalog[saved.make]?.includes(saved.model) && /^\d{4}$/.test(saved.year)) return saved
  } catch {
    return defaultVehicle
  }
  return defaultVehicle
}

export default function App() {
  const cart = useCart()
  const [catalog, setCatalog] = useState<Product[]>(fallbackProducts)
  const [catalogMode, setCatalogMode] = useState<'connecting' | 'live' | 'offline'>('connecting')
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [sort, setSort] = useState<SortOption>('featured')
  const [visibleCount, setVisibleCount] = useState(8)
  const [quickProduct, setQuickProduct] = useState<Product | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [fitmentOpen, setFitmentOpen] = useState(false)
  const [fitmentOnly, setFitmentOnly] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [vehicle, setVehicle] = useState<Vehicle>(loadVehicle)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const fragment = window.location.hash.slice(1)
    if (fragment) document.getElementById(fragment)?.scrollIntoView({ behavior: 'instant' })
  }, [])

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

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const filteredProducts = useMemo(() => {
    const sorted = catalog.filter((product) =>
      (category === 'all' || product.category === category) &&
      (!fitmentOnly || productMatchesVehicle(product, vehicle)),
    )
    if (sort === 'price-low') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') sorted.sort((a, b) => b.price - a.price)
    return sorted
  }, [catalog, category, fitmentOnly, sort, vehicle])

  const visibleProducts = filteredProducts.slice(0, visibleCount)
  const departmentCounts = useMemo(() => {
    const counts = new Map<Category, number>()
    for (const product of catalog) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1)
    }
    return counts
  }, [catalog])
  const possibleMatches = useMemo(() => catalog.filter((product) => productMatchesVehicle(product, vehicle)).length, [catalog, vehicle])

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }

  function selectCategory(next: Category | 'all', matchesOnly = false) {
    setCategory(next)
    setFitmentOnly(matchesOnly)
    setVisibleCount(8)
    window.setTimeout(() => scrollTo('shop'), 20)
  }

  function addToCart(product: Product, options: { finish?: string; size?: string; quantity?: number; price?: number } = {}) {
    cart.addItem(product, options)
    setToast(`${product.name} added to your cart`)
    setCartOpen(true)
  }

  function viewVehicleMatches(next: Vehicle) {
    setVehicle(next)
    try {
      localStorage.setItem('cartunez_vehicle', JSON.stringify(next))
    } catch {
      // The selection still works for this session when storage is unavailable.
    }
    setToast(`Vehicle set to ${next.year} ${next.make} ${next.model}`)
    setFitmentOpen(false)
    selectCategory('all', true)
  }

  function resetFilters() {
    setCategory('all')
    setFitmentOnly(false)
    setSort('featured')
    setVisibleCount(8)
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

  function openAccount() {
    window.open('https://shop.cartunez.in/customer/account/', '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="app" id="top">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header
        departmentCounts={departmentCounts}
        itemCount={cart.itemCount}
        activeCategory={category}
        onCategory={selectCategory}
        onCart={() => setCartOpen(true)}
        onSearch={() => setSearchOpen(true)}
        onFitment={() => setFitmentOpen(true)}
        onAccount={openAccount}
        onNavigate={scrollTo}
      />

      <main id="main">
        <CarShowcase productCount={catalog.length} catalogLive={catalogMode === 'live'} onShop={() => selectCategory('all')} onExperience={() => scrollTo('craft')} />

        <section className="garage-wrap page-width" aria-label="Vehicle selector">
          <div className="garage-bar">
            <div className="garage-icon"><CarFront size={27} strokeWidth={1.6} /></div>
            <div className="garage-copy"><span>YOUR VEHICLE</span><strong>Shopping for your {vehicle.year} {vehicle.make} {vehicle.model}</strong></div>
            <div className="garage-message"><Check size={15} /> {possibleMatches ? `${possibleMatches} possible catalogue ${possibleMatches === 1 ? 'match' : 'matches'}` : 'Ask our team for a tailored recommendation'}</div>
            <button className="garage-change" onClick={() => setFitmentOpen(true)}>Change vehicle <ChevronDown size={16} /></button>
          </div>
        </section>

        <section className="craft-section section-shell" id="craft" aria-labelledby="craft-title">
          <div className="section-heading craft-heading">
            <div><span className="eyebrow">PERSONAL BY DESIGN / 01</span><h2 id="craft-title">Your car.<br /><span>Your signature.</span></h2></div>
            <p>Some cars get you there. Yours should make you feel something. From the first impression to the smallest detail, shape a car that feels unmistakably like you.</p>
          </div>
          <div className="direction-grid" id="builds">
            {directions.map((direction) => (
              <button className="direction-card" key={direction.number} onClick={() => selectCategory(direction.category)}>
                <img src={direction.image} alt={direction.title} loading="lazy" />
                <span className="direction-shade" />
                <span className="direction-number">{direction.number} / {direction.subtitle}</span>
                <span className="direction-content"><strong>{direction.title}</strong><i><ArrowUpRight size={19} /></i></span>
              </button>
            ))}
          </div>
          <div className="craft-detail-grid" id="bodykits">
            <div className="craft-detail-image"><img src={aeroImage} alt="Generated carbon front lip and bodywork design study" loading="lazy" /><span>CARTUNEZ DESIGN STUDY / GENERATED CAMPAIGN IMAGE</span></div>
            <div className="craft-detail-copy"><span className="eyebrow">SMALL DETAILS. BIG DIFFERENCE.</span><h3>A considered edge.<br />A material that catches the light.</h3><p>Explore body styling, wheel finishes and the details that bring the whole build together. The studio confirms the products and dimensions that belong on your vehicle.</p><button className="text-link" onClick={() => selectCategory('styling')}>Explore styling <ArrowRight size={16} /></button></div>
            <div className="craft-detail-image craft-detail-image-small"><img src={stitchImage} alt="Generated espresso leather and champagne stitching material study" loading="lazy" /><span>MATERIAL STUDY / ACTUAL FINISH CONFIRMED FOR YOUR VEHICLE</span></div>
          </div>
        </section>

        <CabinStudio onShop={() => selectCategory('interior')} />

        <section className="audio-story section-shell" id="audio" aria-labelledby="audio-title">
          <div className="audio-story-copy"><span className="eyebrow">SOUND & TECHNOLOGY / 03</span><h2 id="audio-title">Your world.<br /><span>Turned up.</span></h2><p>A favourite track. A familiar voice. A better way to connect with every drive. Explore receivers, speakers, amplifiers and integration with the Cartunez audio team.</p><div className="audio-tags"><span>PIONEER</span><span>JBL</span><span>NAKAMICHI</span><span>ONKYO</span></div><button className="button button-primary" onClick={() => selectCategory('audio')}>Shop audio <ArrowRight size={17} /></button></div>
          <div className="audio-story-image"><img src={audioImage} alt="Generated precision speaker cone and stitched door trim concept" loading="lazy" /><span>PRECISION YOU CAN FEEL / DESIGN CONCEPT</span></div>
        </section>

        <section className="utility-story section-shell" id="performance" aria-labelledby="utility-title">
          <div className="utility-images"><div><img src={utilityImage} alt="Generated SUV with roof basket and driving lights" loading="lazy" /><span>UTILITY / LIGHTING</span></div><div><img src={performanceImage} alt="Generated stainless exhaust and intake components" loading="lazy" /><span>PERFORMANCE / SUITABILITY</span></div></div>
          <div className="utility-copy"><span className="eyebrow">PERFORMANCE & UTILITY / 04</span><h2 id="utility-title">For your kind<br /><span>of drive.</span></h2><p>A little more purpose. A reason to take the long way home. Plan lighting, practical accessories and performance around how you actually use your car.</p><div className="utility-actions"><button className="text-link" onClick={() => selectCategory('lighting')}>Explore lighting <ArrowRight size={16} /></button><button className="text-link" onClick={() => selectCategory('accessories')}>Explore accessories <ArrowRight size={16} /></button></div></div>
        </section>

        <section className="standard-section section-shell" id="standard" aria-labelledby="standard-title">
          <div className="standard-image"><img src={craftImage} alt="Generated hands aligning leather trim at a workbench" loading="lazy" /><span>GENERATED EDITORIAL / NOT A WORKSHOP PHOTOGRAPH</span></div>
          <div className="standard-copy"><span className="eyebrow">THE CARTUNEZ WAY</span><h2 id="standard-title">The details<br /><span>are the difference.</span></h2><div className="standard-points"><div><b>01</b><span><strong>Fit comes first.</strong><small>Your make, model and year set the direction. Compatibility is confirmed before choosing the part.</small></span></div><div><b>02</b><span><strong>The finish matters.</strong><small>Discuss materials, installation and the details you will live with every day.</small></span></div><div><b>03</b><span><strong>Know your options.</strong><small>Understand scope, pricing and applicable warranty terms before your build begins.</small></span></div></div></div>
        </section>

        <section className="category-section section-shell" id="categories" aria-labelledby="categories-title">
          <div className="section-heading"><div><span className="eyebrow">SHOP THE DEPARTMENTS</span><h2 id="categories-title">Find your next upgrade.</h2></div><button className="text-link" onClick={() => selectCategory('all')}>Explore all products <ArrowRight size={16} /></button></div>
          <div className="category-grid">
            {categories.map((item) => (
              <button className="category-card" key={item.id} onClick={() => selectCategory(item.id)}>
                <img src={categoryImages[item.id]} alt="" loading="lazy" />
                <span className="category-shade" />
                <span className="category-number">{item.number} / {departmentCounts.get(item.id) ?? 0} PRODUCTS</span>
                <span className="category-content"><span><strong>{item.name}</strong><small>{item.label}</small></span><i><ArrowUpRight size={19} /></i></span>
              </button>
            ))}
          </div>
        </section>

        <section className="products-section section-shell" id="shop" aria-labelledby="shop-title">
          <div className="section-heading product-section-heading">
            <div><span className="eyebrow">THE CARTUNEZ CATALOGUE</span><h2 id="shop-title">{category === 'all' ? 'Parts for your next chapter.' : categories.find((item) => item.id === category)?.name}</h2><p>Live Magento pricing in INR. Product photography is added when available; category visuals are labelled.</p></div>
            <div className={`catalog-status ${catalogMode}`}><span />{catalogMode === 'live' ? `Live Magento catalogue · ${catalog.length} products` : catalogMode === 'connecting' ? 'Connecting to Magento…' : `Saved catalogue · ${catalog.length} products`}</div>
          </div>
          <div className="shop-fitment-banner"><Wrench size={18} /><span><small>YOUR VEHICLE</small><strong>{vehicle.year} {vehicle.make} {vehicle.model}</strong></span><p>{fitmentOnly ? 'Showing listings that mention your vehicle. The studio confirms exact fitment.' : possibleMatches ? `${possibleMatches} listings mention your vehicle. Exact fitment is confirmed by the studio.` : 'No direct listing match yet. Our team can recommend the right direction.'}</p><button onClick={() => setFitmentOpen(true)}>Check fitment <ArrowUpRight size={15} /></button></div>
          <div className="product-toolbar">
            <div className="filter-tabs" role="tablist" aria-label="Product categories">
              <button role="tab" aria-selected={category === 'all'} className={category === 'all' ? 'active' : ''} onClick={() => { setCategory('all'); setVisibleCount(8) }}>{fitmentOnly ? 'All matches' : 'All parts'} <small>{fitmentOnly ? possibleMatches : catalog.length}</small></button>
              {categories.map((item) => <button role="tab" aria-selected={category === item.id} className={category === item.id ? 'active' : ''} key={item.id} onClick={() => { setCategory(item.id); setVisibleCount(8) }}>{item.name}</button>)}
            </div>
            <label className="sort-select"><span>Sort by</span><select value={sort} onChange={(event) => { setSort(event.target.value as SortOption); setVisibleCount(8) }}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={14} /></label>
          </div>
          {visibleProducts.length ? (
            <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} onQuickView={setQuickProduct} onAdd={addToCart} />)}</div>
          ) : (
            <div className="empty-results"><CircleGauge size={32} /><h3>{fitmentOnly ? 'No listings in this view mention your vehicle.' : 'No products in this department yet.'}</h3><button className="button button-outline" onClick={resetFilters}>View all products</button></div>
          )}
          <div className="lineup-footer"><span>Showing {visibleProducts.length} of {filteredProducts.length} products</span><div>{visibleCount < filteredProducts.length && <button className="button button-outline" onClick={() => setVisibleCount((count) => count + 8)}>Load more <ArrowRight size={15} /></button>}<button className="text-link" onClick={resetFilters}>Reset filters</button></div></div>
        </section>

        <section className="services-section section-shell" id="services" aria-labelledby="services-title">
          <div className="section-heading"><div><span className="eyebrow">CARTUNEZ / HYDERABAD & SECUNDERABAD</span><h2 id="services-title">Your upgrade.<br /><span>The details.</span></h2></div><p>Car accessories and customisation, from the seat you settle into to the sound you take the long way home for. Explore the studio services behind every build.</p></div>
          <div className="service-grid">{services.map((service) => <a className="service-card" key={service.number} href={service.url} target="_blank" rel="noreferrer"><span>{service.number} / EXPLORE</span><h3>{service.name}</h3><ArrowUpRight size={20} /></a>)}</div>
        </section>

        <section className="visit-section" id="visit" aria-labelledby="visit-title">
          <img className="visit-background" src={closingImage} alt="Generated silver coupe at the threshold of a midnight atelier" loading="lazy" />
          <div className="visit-shade" />
          <div className="visit-content page-width">
            <div className="visit-heading"><span className="eyebrow">YOUR CAR / THE NEXT CHAPTER</span><h2 id="visit-title">Ready to<br /><span>make it yours?</span></h2><p>Bring the car. Bring the idea. Let’s shape what comes next.</p><div className="visit-actions"><a className="button button-primary" href="https://wa.me/919949695030?text=Hi%20CARTUNEZ!%0AI%E2%80%99d%20like%20to%20request%20a%20quote%20for%20my%20car." target="_blank" rel="noreferrer"><MessageCircle size={17} /> Start on WhatsApp</a><a className="button button-ghost" href="tel:+919949695030"><Phone size={17} /> +91 99496 95030</a></div></div>
            <div className="visit-card"><span className="eyebrow">FIND YOUR WAY</span><h3>The S.P. Road workshop.</h3><div><MapPin size={19} /><p>Shop No. 12 & 13, Veer Hanuman Temple<br />S.P. Road, Secunderabad<br />Hyderabad, Telangana 500003</p></div><div><Headphones size={19} /><p>Mon–Sat · 11:00 AM–10:00 PM<br />Sunday · 11:30 AM–6:00 PM</p></div><div><Mail size={19} /><a href="mailto:adnan@cartunez.in">adnan@cartunez.in</a></div><a className="text-link" href="https://www.google.com/maps/search/?api=1&query=CARTUNEZ%20Shop%2012%2013%20Veer%20Hanuman%20Temple%20SP%20Road%20Secunderabad%20500003" target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight size={16} /></a><small>Call or message before travelling to confirm timing and availability.</small></div>
          </div>
        </section>

        <section className="commerce-benefits section-shell" aria-label="Shopping benefits"><div><Truck size={24} /><span><strong>Delivery across India</strong><small>Free on orders over ₹1,999</small></span></div><div><Wrench size={24} /><span><strong>Studio fitting</strong><small>S.P. Road, Secunderabad</small></span></div><div><ShieldCheck size={24} /><span><strong>Fitment first</strong><small>Confirmed by real specialists</small></span></div><div><MessageCircle size={24} /><span><strong>Talk to Cartunez</strong><small>+91 99496 95030</small></span></div></section>
      </main>

      <footer className="site-footer">
        <div className="footer-main section-shell">
          <div className="footer-brand"><Logo /><p>Good cars deserve a personal touch.<br />Customisation and accessories for Hyderabad & Secunderabad.</p><a className="footer-magento" href="https://shop.cartunez.in" target="_blank" rel="noreferrer">Open the Magento store <ArrowUpRight size={14} /></a></div>
          <div className="footer-links"><div><h3>Shop</h3>{categories.map((item) => <button key={item.id} onClick={() => selectCategory(item.id)}>{item.name}</button>)}</div><div><h3>Explore</h3><button onClick={() => scrollTo('craft')}>Customisation</button><button onClick={() => scrollTo('cabin-studio')}>Cabin studio</button><button onClick={() => scrollTo('services')}>Studio services</button><button onClick={() => scrollTo('visit')}>Visit the workshop</button></div><div><h3>Support</h3><button onClick={() => setFitmentOpen(true)}>Find my fit</button><a href="tel:+919949695030">+91 99496 95030</a><a href="mailto:adnan@cartunez.in">adnan@cartunez.in</a><a href="https://shop.cartunez.in" target="_blank" rel="noreferrer">Store policies <ArrowUpRight size={12} /></a></div></div>
        </div>
        <div className="footer-bottom section-shell"><span>© 2026 CARTUNEZ. MAKE IT YOURS.</span><div><a href="https://cartunez.in" target="_blank" rel="noreferrer">Portfolio</a><a href="https://shop.cartunez.in" target="_blank" rel="noreferrer">Magento shop</a><span>INR / INDIA</span></div><span>CAR CUSTOMISATION · HYDERABAD & SECUNDERABAD</span></div>
      </footer>

      <CartDrawer open={cartOpen} items={cart.items} subtotal={cart.subtotal} onClose={() => setCartOpen(false)} onQuantity={cart.updateQuantity} onRemove={cart.removeItem} onCheckout={openCheckout} onShop={shopFromEmpty} />
      <QuickView key={quickProduct?.id || 'quick-view'} product={quickProduct} onClose={() => setQuickProduct(null)} onAdd={addToCart} />
      {searchOpen && <SearchModal products={catalog} onClose={() => setSearchOpen(false)} onProduct={setQuickProduct} onCategory={selectCategory} />}
      {fitmentOpen && <FitmentModal vehicle={vehicle} products={catalog} onClose={() => setFitmentOpen(false)} onApply={viewVehicleMatches} />}
      {checkoutOpen && <CheckoutModal items={cart.items} subtotal={cart.subtotal} onClose={() => setCheckoutOpen(false)} onComplete={(items) => { cart.removeOrderedItems(items); setCheckoutOpen(false) }} />}
      {toast && <div className="toast" role="status"><span><Check size={15} /></span>{toast}</div>}
    </div>
  )
}
