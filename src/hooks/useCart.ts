import { useEffect, useMemo, useState } from 'react'
import type { CartItem, Product } from '../types'

const storageKey = 'cartunez_cart_v2'

function readCart(): CartItem[] {
  try {
    const stored = localStorage.getItem(storageKey)
    const items = stored ? JSON.parse(stored) : []
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(readCart)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items))
    } catch {
      // Keep the selection usable for this session.
    }
  }, [items])

  const subtotal = useMemo(() => items.reduce((total, item) => total + item.product.price * item.quantity, 0), [items])
  const itemCount = useMemo(() => items.reduce((total, item) => total + item.quantity, 0), [items])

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

  return { items, subtotal, itemCount, addItem, updateQuantity, removeItem, removeOrderedItems }
}
