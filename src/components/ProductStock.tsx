interface ProductStockProps {
  status?: string
  live: boolean
}

export function ProductStock({ status, live }: ProductStockProps) {
  if (!live || (status !== 'IN_STOCK' && status !== 'OUT_OF_STOCK')) {
    return <span className="part-stock stock-pending">Stock unconfirmed</span>
  }
  const inStock = status === 'IN_STOCK'
  return <span className={`part-stock ${inStock ? 'stock-available' : 'stock-unavailable'}`}>{inStock ? 'In stock' : 'Out of stock'}</span>
}
