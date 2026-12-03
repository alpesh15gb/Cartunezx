import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { build } from 'vite'

const { values: { base, outDir, emptyOutDir } } = parseArgs({
  options: {
    base: { type: 'string', default: '/' },
    outDir: { type: 'string', default: 'dist' },
    emptyOutDir: { type: 'boolean' },
  },
})
const publicOrigin = 'https://cartunez.in'
const output = resolve(outDir)
const compilerOutput = await mkdtemp(resolve('node_modules', '.cartunez-prerender-'))

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}

try {
  await build({ base, build: { outDir: output, emptyOutDir, manifest: 'render-manifest.json' } })
  const manifestPath = resolve(output, 'render-manifest.json')
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
  await rm(manifestPath)
  await build({
    base,
    build: {
      ssr: 'src/prerender.tsx',
      outDir: compilerOutput,
      copyPublicDir: false,
    },
  })

  const { renderHome, renderSitePages } = await import(pathToFileURL(resolve(compilerOutput, 'prerender.js')).href)
  const pages = renderSitePages()
  const template = await readFile(resolve(output, 'index.html'), 'utf8')

  // Include each route's extracted CSS in its HTML before the lazy client module loads.
  function pageTemplate(entry, markup) {
    const styles = new Set()
    const seen = new Set()
    function visit(key) {
      if (seen.has(key)) return
      seen.add(key)
      const chunk = manifest[key]
      for (const dependency of chunk.imports ?? []) visit(dependency)
      for (const css of chunk.css ?? []) styles.add(base.replace(/\/?$/, '/') + css)
    }
    visit(entry)
    const links = [...styles].filter(href => !template.includes(`href="${href}"`))
      .map(href => `    <link rel="stylesheet" href="${escapeHtml(href)}" />`).join('\n')
    return template.replace('</head>', () => `${links}\n  </head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
  }
  await writeFile(resolve(output, 'index.html'), pageTemplate('src/App.tsx', renderHome()), 'utf8')
  for (const page of pages) {
    const folder = resolve(output, '.' + page.path)
    const html = pageTemplate('src/components/SitePages.tsx', page.markup)
      .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(page.title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/>/, () => `<meta name="description" content="${escapeHtml(page.description)}" />`)
      .replace('href="https://cartunez.in/"', () => `href="${new URL(page.path, publicOrigin)}"`)
    await mkdir(folder, { recursive: true })
    await writeFile(resolve(folder, 'index.html'), html)
  }

  const locations = ['/', ...pages.map(({ path }) => path)]
    .map((pathname) => `  <url><loc>${new URL(pathname, publicOrigin)}</loc></url>`)
    .join('\n')
  await writeFile(resolve(output, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    locations,
    '</urlset>',
    '',
  ].join('\n'))
  await writeFile(resolve(output, 'robots.txt'), [
    'User-Agent: *', 'Allow: /',
    ...['/app', '/admin', '/store', '/healthz', '/release.json'].map((path) => `Disallow: ${path}`),
    `Sitemap: ${publicOrigin}/sitemap.xml`, '',
  ].join('\n'))
  console.log(`Generated ${pages.length} portfolio pages, sitemap.xml and robots.txt.`)
} finally {
  await rm(compilerOutput, { recursive: true, force: true })
}
