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
  await build({ base, build: { outDir: output, emptyOutDir } })
  await build({
    base,
    build: {
      ssr: 'src/prerender.tsx',
      outDir: compilerOutput,
      copyPublicDir: false,
    },
  })

  const { renderSitePages } = await import(pathToFileURL(resolve(compilerOutput, 'prerender.js')).href)
  const pages = renderSitePages()
  const template = await readFile(resolve(output, 'index.html'), 'utf8')
  for (const page of pages) {
    const folder = resolve(output, '.' + page.path)
    const html = template
      .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(page.title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/>/, () => `<meta name="description" content="${escapeHtml(page.description)}" />`)
      .replace('href="https://cartunez.in/"', () => `href="${new URL(page.path, publicOrigin)}"`)
      .replace('<div id="root"></div>', () => `<div id="root">${page.markup}</div>`)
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
