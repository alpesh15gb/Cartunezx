import { categories, getCategoryName } from '../data/products'
import { getProductType, getProductTypeFor, typeInDepartment } from './catalogTaxonomy'
import { vehicleCatalog } from './fitment'
import type { Category, Product, SortOption, Vehicle } from '../types'

export const budgets = [2000, 5000, 10000, 25000, 50000]

export interface CatalogFilters {
  query: string
  category: Category | 'all'
  productType: string | null
  maxPrice: number | null
  vehicle: Vehicle | null
  sort: SortOption
}

export const defaultFilters: CatalogFilters = {
  query: '', category: 'all', productType: null, maxPrice: null, vehicle: null, sort: 'featured',
}

export function readCatalogFilters(search: string): CatalogFilters {
  const params = new URLSearchParams(search)
  const category = categories.find((item) => item.id === params.get('category'))?.id ?? 'all'
  const productType = getProductType(params.get('type'))
  const maximum = Number(params.get('max'))
  const sort = params.get('sort')
  const [make, model, year] = (params.get('vehicle') || '').split('~')
  const validVehicle = Object.hasOwn(vehicleCatalog, make) && vehicleCatalog[make].includes(model) && /^\d{4}$/.test(year)
  return {
    query: params.get('q') || '',
    category,
    productType: productType && typeInDepartment(productType, category) ? productType.id : null,
    maxPrice: budgets.includes(maximum) ? maximum : null,
    sort: sort === 'price-low' || sort === 'price-high' ? sort : 'featured',
    vehicle: validVehicle ? { make, model, year } : null,
  }
}

export function writeCatalogFilters(url: URL, filters: CatalogFilters) {
  const values = {
    q: filters.query.trim(),
    category: filters.category === 'all' ? '' : filters.category,
    type: filters.productType,
    max: filters.maxPrice?.toString(),
    sort: filters.sort === 'featured' ? '' : filters.sort,
    vehicle: filters.vehicle ? [filters.vehicle.make, filters.vehicle.model, filters.vehicle.year].join('~') : '',
  }
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  return url
}

function normalize(text: string) {
  return text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

export function indexCatalog(products: Product[]) {
  return products.map((product) => {
    const name = normalize(product.name)
    const sku = normalize(product.sku).replaceAll(' ', '')
    const keywords = normalize([product.name, product.sku, product.brand, getCategoryName(product.category), getProductTypeFor(product)?.label, ...product.fitment].join(' '))
    return { product, name, compactName: name.replaceAll(' ', ''), sku, keywords }
  })
}

export function searchCatalog(index: ReturnType<typeof indexCatalog>, query: string) {
  if (!query.trim()) return index.map((entry) => entry.product)
  const normalized = normalize(query)
  const compact = normalized.replaceAll(' ', '')
  const tokens = normalized.split(' ').filter((word) => word && !['the', 'for', 'my', 'and'].includes(word))
  if (!tokens.length) return []
  return index.flatMap(({ product, name, compactName, sku, keywords }) => {
    const exact = sku === compact || name === normalized
    const phrase = compactName.includes(compact) || sku.includes(compact)
    const tokenMatch = tokens.every((word) => keywords.includes(word) || (
      word.length > 4 && word.endsWith('s') && keywords.includes(word.slice(0, -1))
    ))
    if (!exact && !phrase && !tokenMatch) return []
    const rank = exact ? 0 : phrase ? 1 : 2
    return [{ product, rank }]
  }).sort((a, b) => a.rank - b.rank).map((entry) => entry.product)
}
