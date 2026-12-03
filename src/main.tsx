import React from 'react'
import ReactDOM from 'react-dom/client'
import { getSitePage } from './data/sitePages'
import './styles.css'
import './studio.css'

function forwardLegacyShopLink() {
  const url = new URL(window.location.href)
  // Old catalogue links used the portfolio homepage with a fragment or filter query.
  const catalogLink = ['#shop', '#products', '#categories', '#search'].includes(url.hash) ||
    (!url.hash && ['q', 'sku', 'type', 'category', 'max', 'sort', 'vehicle'].some((key) => url.searchParams.has(key)))
  if (!catalogLink) return false
  url.pathname = '/shop/'
  window.location.replace(url.href)
  return true
}

async function mount() {
  const root = document.getElementById('root')!
  if (window.location.pathname === '/') {
    if (forwardLegacyShopLink()) return
    window.addEventListener('hashchange', forwardLegacyShopLink)
  }

  const page = getSitePage(window.location.pathname)
  if (page) {
    document.title = page.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://cartunez.in${page.path}`)
  }
  if (page && page.kind !== 'shop') {
    const { SitePageView } = await import('./components/SitePages')
    const content = <React.StrictMode><SitePageView page={page} /></React.StrictMode>
    if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, content)
    else ReactDOM.createRoot(root).render(content)
    return
  }

  const { default: App } = await import('./App')
  const content = <React.StrictMode><App shopPage={page?.kind === 'shop'} /></React.StrictMode>
  if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, content)
  else ReactDOM.createRoot(root).render(content)
}

void mount()
