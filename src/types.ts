export type Category = 'audio' | 'lighting' | 'interior' | 'styling' | 'dashcams' | 'car-care' | 'accessories'
export type ProductVisual = 'wheel' | 'split-wheel' | 'aero' | 'wing' | 'headlight' | 'lightbar' | 'seat' | 'steering'
export type SortOption = 'featured' | 'price-low' | 'price-high'

export interface Product {
  id: string
  sku: string
  name: string
  category: Category
  visual: ProductVisual
  image?: string
  url?: string
  brand?: string
  stockStatus?: string
  tagline: string
  description: string
  price: number
  compareAt?: number
  rating: number
  reviews: number
  badge?: string
  finishes: string[]
  sizes?: string[]
  features: string[]
  fitment: string[]
}

export interface CartItem {
  key: string
  product: Product
  quantity: number
  finish: string
  size?: string
}

export interface Vehicle {
  make: string
  model: string
  year: string
}

export interface CheckoutDetails {
  email: string
  phone: string
  firstName: string
  lastName: string
  address: string
  city: string
  state: string
  postalCode: string
  country: string
}
