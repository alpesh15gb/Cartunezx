import snapshotCatalog from './catalog-snapshot.json'
import audioImage from '../assets/cartunez/departments/audio.webp'
import lightingImage from '../assets/cartunez/departments/lighting.webp'
import interiorImage from '../assets/cartunez/departments/interior.webp'
import stylingImage from '../assets/cartunez/departments/styling.webp'
import dashcamsImage from '../assets/cartunez/departments/dashcams.webp'
import carCareImage from '../assets/cartunez/departments/car-care.webp'
import accessoriesImage from '../assets/cartunez/departments/accessories.webp'
import { detectFitment } from '../lib/fitment'
import type { Category, Product, ProductVisual } from '../types'

export const categoryImages: Record<Category, string> = {
  audio: audioImage,
  lighting: lightingImage,
  interior: interiorImage,
  styling: stylingImage,
  dashcams: dashcamsImage,
  'car-care': carCareImage,
  accessories: accessoriesImage,
}

export const categories: { id: Category; name: string; label: string; number: string }[] = [
  { id: 'audio', name: 'Audio', label: 'Sound & infotainment', number: '01' },
  { id: 'lighting', name: 'Lighting', label: 'See and be seen', number: '02' },
  { id: 'interior', name: 'Interior', label: 'Your everyday cabin', number: '03' },
  { id: 'styling', name: 'Styling', label: 'Presence and detail', number: '04' },
  { id: 'dashcams', name: 'Dashcams', label: 'A clearer perspective', number: '05' },
  { id: 'car-care', name: 'Car care', label: 'Protect every journey', number: '06' },
  { id: 'accessories', name: 'Accessories', label: 'Considered essentials', number: '07' },
]

export const magentoCategoryIds: Record<number, Category> = {
  9: 'audio',
  12: 'styling',
  16: 'accessories',
  18: 'dashcams',
  23: 'lighting',
  29: 'car-care',
  44: 'interior',
}

const categoryVisuals: Record<Category, ProductVisual> = {
  audio: 'steering',
  lighting: 'headlight',
  interior: 'seat',
  styling: 'aero',
  dashcams: 'lightbar',
  'car-care': 'wing',
  accessories: 'steering',
}

export const getCategoryName = (category: Category) => categories.find((item) => item.id === category)?.name || category

export const products: Product[] = snapshotCatalog.map((item) => {
  const category = item.category as Category

  return {
    id: item.url_key,
    sku: item.sku,
    name: item.name,
    category,
    visual: categoryVisuals[category],
    url: `https://shop.cartunez.in/${item.url_key}.html`,
    brand: item.brand === 'Cartunez' ? undefined : item.brand,
    stockStatus: item.stock,
    tagline: `${item.brand} / ${getCategoryName(category)}`,
    description: `${item.name}. Available through the Cartunez catalogue with delivery across India and studio fitment support. Confirm exact vehicle compatibility with the Cartunez team before purchase.`,
    price: item.price,
    compareAt: item.regular > item.price ? item.regular : undefined,
    rating: 0,
    reviews: 0,
    badge: item.discount > 0 ? `${item.discount}% off` : item.stock === 'IN_STOCK' ? undefined : 'Check availability',
    finishes: ['Standard'],
    features: ['Cartunez catalogue product', 'Studio fitment consultation available', 'Delivery across India'],
    fitment: detectFitment(item.name),
  }
})

export const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value)

export const finishColors: Record<string, string> = {
  Standard: '#777b80',
  Graphite: '#30343a',
  'Satin Silver': '#b7bdc5',
  Silver: '#b7bdc5',
  Bronze: '#ae8154',
  'Black / Red': '#d91424',
  'All Black': '#242424',
}
