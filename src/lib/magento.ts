import { getCategoryName, magentoCategoryIds } from '../data/products'
import { detectFitment } from './fitment'
import type { Product } from '../types'

const endpoint = import.meta.env.VITE_MAGENTO_GRAPHQL_URL?.trim() || '/graphql'
const storeCode = import.meta.env.VITE_MAGENTO_STORE_CODE || 'default'
const shopOrigin = 'https://shop.cartunez.in'

export class MagentoResponseError extends Error {}

export async function magentoRequest<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 25000)

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Store: storeCode,
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    })

    if (!response.ok) throw new Error(`Magento returned ${response.status}`)

    const payload = await response.json()
    if (payload.errors?.length) throw new MagentoResponseError(payload.errors[0]?.message || 'Magento GraphQL error')
    if (!payload.data) throw new Error('Magento returned an empty response.')
    return payload.data as T
  } finally {
    window.clearTimeout(timeout)
  }
}

const catalogQuery = `
  query CartunezCatalog($page: Int!) {
    products(search: "", pageSize: 100, currentPage: $page) {
      total_count
      page_info { current_page page_size total_pages }
      items {
        id
        sku
        name
        url_key
        description { html }
        short_description { html }
        price_range {
          minimum_price {
            regular_price { value currency }
            final_price { value currency }
            discount { percent_off }
          }
        }
        rating_summary
        review_count
        stock_status
        categories { id name }
        media_gallery { url position }
      }
    }
  }
`

interface MagentoProduct {
  id: string
  sku: string
  name: string
  url_key: string
  description?: { html: string }
  short_description?: { html: string }
  price_range: {
    minimum_price: {
      regular_price: { value: number; currency: string }
      final_price: { value: number; currency: string }
      discount: { percent_off: number }
    }
  }
  rating_summary: number
  review_count: number
  stock_status: string
  categories: { id: number; name: string }[]
  media_gallery: { url: string; position: number }[]
}

function htmlToText(html = '') {
  const text = html.replace(/<[^>]+>/g, ' ')
  if (typeof document !== 'undefined') {
    const element = document.createElement('textarea')
    element.innerHTML = text
    return element.value.replace(/\s+/g, ' ').trim()
  }

  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function mapProduct(item: MagentoProduct): Product | null {
  const categoryId = item.categories.find((category) => magentoCategoryIds[category.id])?.id
  if (!categoryId) return null

  const category = magentoCategoryIds[categoryId]
  const brand = item.categories.find((category) =>
    !magentoCategoryIds[category.id] && category.name !== 'Brands',
  )?.name
  const price = item.price_range.minimum_price.final_price.value
  const regularPrice = item.price_range.minimum_price.regular_price.value
  const discount = item.price_range.minimum_price.discount.percent_off
  const description = htmlToText(item.short_description?.html || item.description?.html)
  const image = [...item.media_gallery]
    .sort((a, b) => a.position - b.position)
    .find((media) => media.url && !/placeholder/i.test(media.url))?.url

  return {
    id: item.url_key || String(item.id),
    sku: item.sku,
    name: item.name,
    category,
    visual: category === 'lighting' ? 'headlight' : category === 'interior' ? 'seat' : category === 'styling' ? 'aero' : 'steering',
    image: image ? new URL(image, shopOrigin).toString() : undefined,
    url: `${shopOrigin}/${item.url_key}.html`,
    brand,
    stockStatus: item.stock_status,
    tagline: `${brand ? `${brand} / ` : ''}${getCategoryName(category)}`,
    description: description || `${item.name}. Contact the Cartunez studio to confirm product details and exact vehicle compatibility.`,
    price,
    compareAt: regularPrice > price ? regularPrice : undefined,
    rating: item.rating_summary || 0,
    reviews: item.review_count || 0,
    badge: discount > 0 ? `Save ${Math.round(discount)}%` : item.stock_status === 'IN_STOCK' ? undefined : 'Check availability',
    finishes: ['Standard'],
    features: ['Cartunez catalogue product', 'Studio fitment consultation available', 'Delivery across India'],
    fitment: detectFitment(`${item.name} ${description}`),
  }
}

let catalogRequest: Promise<Product[]> | null = null

export function fetchMagentoCatalog(): Promise<Product[]> {
  if (!catalogRequest) {
    catalogRequest = (async () => {
      const first = await magentoRequest<{ products: { total_count: number; page_info: { total_pages: number }; items: MagentoProduct[] } }>(catalogQuery, { page: 1 })
      const remaining = await Promise.all(
        Array.from({ length: Math.max(0, first.products.page_info.total_pages - 1) }, (_, index) =>
          magentoRequest<{ products: { items: MagentoProduct[] } }>(catalogQuery, { page: index + 2 }),
        ),
      )
      const items = [first.products, ...remaining.map((page) => page.products)].flatMap((page) => page.items)
      return items.map(mapProduct).filter((product): product is Product => Boolean(product))
    })().catch((error) => {
      catalogRequest = null
      throw error
    })
  }

  return catalogRequest
}

export function getMagentoProductUrl(product: Product) {
  return product.url || `${shopOrigin}/${product.id}.html`
}
