import { renderToString } from 'react-dom/server'
import App from './App'
import { SitePageView } from './components/SitePages'
import { sitePages } from './data/sitePages'

export function renderSitePages() {
  return sitePages.map((page) => ({
    path: page.path,
    title: page.title,
    description: page.description,
    markup: renderToString(<SitePageView page={page} />),
  }))
}

export function renderHome() {
  return renderToString(<App />)
}
