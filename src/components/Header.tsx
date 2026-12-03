import { useEffect, useRef } from 'react'
import { Search, ShoppingBag, UserRound } from 'lucide-react'
import type { SitePage } from '../data/sitePages'
import { useCartItemCount } from '../hooks/useCart'
import { Logo } from './Logo'

interface HeaderProps {
  page?: SitePage['kind']
  onCart?: () => void
  onSearch?: () => void
}

export function Header({ page, onCart, onSearch }: HeaderProps) {
  const itemCount = useCartItemCount()
  const searchButton = useRef<HTMLButtonElement>(null)
  const cartButton = useRef<HTMLButtonElement>(null)
  // Studio-page links open the named panel after the shop has mounted.
  useEffect(() => {
    if (!onCart && !onSearch) return
    function openLinkedTool() {
      const openPanel = window.location.hash === '#cart' ? onCart
        : window.location.hash === '#search' ? onSearch : undefined
      if (openPanel) {
        const trigger = window.location.hash === '#cart' ? cartButton : searchButton
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
        trigger.current?.focus({ preventScroll: true })
        openPanel()
      }
    }
    openLinkedTool()
    window.addEventListener('hashchange', openLinkedTool)
    return () => window.removeEventListener('hashchange', openLinkedTool)
  }, [onCart, onSearch])

  const searchControl = <><Search size={18} aria-hidden="true" /><span>Search parts</span></>
  const cartContent = <>
    <ShoppingBag size={19} aria-hidden="true" />
    <span>Cart</span>{' '}
    {Boolean(itemCount) && <span className="nav-cart-count">{itemCount}<span className="visually-hidden">{itemCount === 1 ? ' item' : ' items'}</span></span>}
  </>

  return (
    <header className="store-header">
      <div className="store-header-inner page-width">
        <a className="logo-link" href={page ? '/' : '#top'} aria-label="Cartunez home"><Logo /></a>
        <nav className="store-nav" aria-label="Main navigation">
          <a href={page === 'shop' ? '#shop' : '/shop/'} aria-current={page === 'shop' ? 'page' : undefined}>Shop</a>
          <a href="/services/" aria-current={page === 'services' ? 'page' : page === 'service' ? 'location' : undefined}>Studio services</a>
          <a href="/visit/" aria-current={page === 'visit' ? 'page' : undefined}>Visit us</a>
          <a href="/enquire/" aria-current={page === 'enquire' ? 'page' : undefined}>Request a quote</a>
        </nav>
        <div className="store-header-tools">
          {page === 'shop' && onSearch
            ? <button ref={searchButton} className="nav-search" type="button" onClick={onSearch} aria-label="Search parts">{searchControl}</button>
            : <a className="nav-search" href="/shop/#search" aria-label="Search parts">{searchControl}</a>}
          <a className="icon-button" href="https://shop.cartunez.in/customer/account/" target="_blank" rel="noreferrer" aria-label="My account (opens in a new tab)" title="My account"><UserRound size={19} aria-hidden="true" /></a>
          {onCart
            ? <button ref={cartButton} className="store-cart" type="button" onClick={onCart}>{cartContent}</button>
            : <a className="store-cart" href="/shop/#cart">{cartContent}</a>}
        </div>
      </div>
    </header>
  )
}
