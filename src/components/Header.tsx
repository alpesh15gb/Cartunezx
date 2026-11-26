import { useState } from 'react'
import { ArrowUpRight, Menu, Search, ShoppingBag, UserRound, Wrench, X } from 'lucide-react'
import { categories } from '../data/products'
import type { Category } from '../types'
import { Logo } from './Logo'

interface HeaderProps {
  departmentCounts: ReadonlyMap<Category, number>
  itemCount: number
  activeCategory: Category | 'all'
  onCategory: (category: Category | 'all') => void
  onCart: () => void
  onSearch: () => void
  onFitment: () => void
  onAccount: () => void
  onNavigate: (section: string) => void
}

export function Header({ departmentCounts, itemCount, activeCategory, onCategory, onCart, onSearch, onFitment, onAccount, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  function selectCategory(category: Category | 'all') {
    onCategory(category)
    setMobileOpen(false)
  }

  function navigate(section: string) {
    setMobileOpen(false)
    onNavigate(section)
  }

  return (
    <>
      <div className="announcement">
        <span>Free delivery on orders over ₹1,999</span>
        <span className="announcement-divider" />
        <span>Shop online · Fit at our S.P. Road studio</span>
      </div>
      <header className="site-header">
        <button className="mobile-menu-button icon-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
        <a className="logo-link" href="#top" aria-label="Cartunez home"><Logo /></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <button onClick={() => navigate('top')}>The workshop</button>
          <button onClick={() => navigate('craft')}>Customisation</button>
          <button className={activeCategory === 'all' ? 'active' : ''} onClick={() => selectCategory('all')}>Shop</button>
          <button onClick={() => navigate('categories')}>Departments</button>
          <a href="/services/">Services</a>
          <a href="/visit/">Visit us</a>
        </nav>
        <div className="header-actions">
          <button className="fitment-button" onClick={onFitment}><Wrench size={15} /> Find my fit</button>
          <button className="icon-button desktop-only" onClick={onSearch} aria-label="Search products"><Search size={19} /></button>
          <button className="icon-button desktop-only" onClick={onAccount} aria-label="Account"><UserRound size={19} /></button>
          <button className="icon-button cart-button" onClick={onCart} aria-label={`Open cart with ${itemCount} items`}>
            <ShoppingBag size={19} />
            {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
          </button>
        </div>
      </header>
      {mobileOpen && (
        <div className="mobile-nav-backdrop" onMouseDown={() => setMobileOpen(false)}>
          <nav className="mobile-nav" aria-label="Mobile navigation" onMouseDown={(event) => event.stopPropagation()}>
            <div className="mobile-nav-head"><Logo /><button className="icon-button" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={21} /></button></div>
            <span className="mobile-nav-label">EXPLORE CARTUNEZ</span>
            <button onClick={() => navigate('craft')}>Customisation <ArrowUpRight size={18} /></button>
            <button onClick={() => selectCategory('all')}>Shop all accessories <ArrowUpRight size={18} /></button>
            <a href="/services/">Studio services <ArrowUpRight size={18} /></a>
            <a href="/visit/">Visit the studio <ArrowUpRight size={18} /></a>
            <a href="/enquire/">Request a quote <ArrowUpRight size={18} /></a>
            <span className="mobile-nav-label">SHOP BY DEPARTMENT</span>
            {categories.map((category) => (
              <button key={category.id} onClick={() => selectCategory(category.id)}><span>{category.name}</span><small>{departmentCounts.get(category.id) ?? 0} products</small></button>
            ))}
            <button className="mobile-nav-fit" onClick={() => { setMobileOpen(false); onFitment() }}><Wrench size={17} /> Find parts for my vehicle</button>
            <button className="mobile-nav-search" onClick={() => { setMobileOpen(false); onSearch() }}><Search size={17} /> Search Cartunez</button>
            <button className="mobile-nav-search" onClick={() => { setMobileOpen(false); onAccount() }}><UserRound size={17} /> My account</button>
          </nav>
        </div>
      )}
    </>
  )
}
