import { useMemo, useSyncExternalStore } from 'react'
import type { CartItem, Product } from '../types'

const storageKey = 'cartunez_cart_v2'

const emptyCart: CartItem[] = []
let cachedItems = emptyCart
let cachedValue: string | null = null
const listeners = new Set<() => void>()

function readCart() {
  try {
    const value = localStorage.getItem(storageKey)
    if (value !== cachedValue) {
      cachedValue = value
      const items = value ? JSON.parse(value) : []
      cachedItems = Array.isArray(items) ? items : emptyCart
    }
  } catch {
    // Keep the in-memory cart available when browser storage is unavailable.
  }
  return cachedItems
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const sync = (event: StorageEvent) => {
    if (!event.key || event.key === storageKey) listener()
  }
  window.addEventListener('storage', sync)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', sync)
  }
}

function setItems(update: (current: CartItem[]) => CartItem[]) {
  cachedItems = update(readCart())
  try {
    const value = JSON.stringify(cachedItems)
    localStorage.setItem(storageKey, value)
    cachedValue = value
  } catch {
    // The current tab can still shop without persisting the change.
  }
  for (const listener of listeners) listener()
}

const serverCart = () => emptyCart

export function useCartItemCount() {
  return useSyncExternalStore(subscribe, () => readCart().reduce((sum, item) => sum + item.quantity, 0), () => 0)
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, readCart, serverCart)

  const subtotal = useMemo(() => items.reduce((total, item) => total + item.product.price * item.quantity, 0), [items])

  function addItem(product: Product, options: { finish?: string; size?: string; quantity?: number; price?: number } = {}) {
    const finish = options.finish || product.finishes[0]
    const size = options.size || product.sizes?.[0]
    const key = `${product.id}-${finish}-${size || 'one-size'}`
    const quantity = options.quantity || 1
    const pricedProduct = options.price === undefined ? product : { ...product, price: options.price }

    setItems((current) => {
      const existing = current.find((item) => item.key === key)
      if (existing) {
        return current.map((item) => item.key === key ? { ...item, quantity: item.quantity + quantity } : item)
      }
      return [...current, { key, product: pricedProduct, quantity, finish, size }]
    })
  }

  function updateQuantity(key: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(key)
      return
    }
    setItems((current) => current.map((item) => item.key === key ? { ...item, quantity } : item))
  }

  function removeItem(key: string) {
    setItems((current) => current.filter((item) => item.key !== key))
  }

  function removeOrderedItems(ordered: Pick<CartItem, 'key' | 'quantity'>[]) {
    const quantities = new Map(ordered.map(({ key, quantity }) => [key, quantity]))
    setItems((current) => current
      .map((item) => ({ ...item, quantity: item.quantity - (quantities.get(item.key) ?? 0) }))
      .filter((item) => item.quantity > 0),
    )
  }

  return { items, subtotal, addItem, updateQuantity, removeItem, removeOrderedItems }
}
