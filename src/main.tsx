import React from 'react'
import ReactDOM from 'react-dom/client'
import { getSitePage } from './data/sitePages'
import './styles.css'
import './studio.css'

async function mount() {
  const root = document.getElementById('root')!
  const page = getSitePage(window.location.pathname)

  if (page) {
    const { SitePageView } = await import('./components/SitePages')
    document.title = page.title
    const content = <React.StrictMode><SitePageView page={page} /></React.StrictMode>
    if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, content)
    else ReactDOM.createRoot(root).render(content)
    return
  }

  const { default: App } = await import('./App')
  const content = <React.StrictMode><App /></React.StrictMode>
  if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, content)
  else ReactDOM.createRoot(root).render(content)
}

void mount()
