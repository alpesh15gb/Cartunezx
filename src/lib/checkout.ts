import type { CartItem, CheckoutDetails } from '../types'
import { MagentoResponseError, magentoRequest } from './magento'

export interface Money {
  value: number
  currency: string
}

export interface Region {
  id: number
  code: string
  name: string
}

export interface ShippingMethod {
  carrier_code: string
  method_code: string | null
  carrier_title: string
  method_title: string | null
  available: boolean
  amount: Money
  price_incl_tax: Money
  error_message: string | null
}

export interface PaymentMethod {
  code: string
  title: string
}

const configuredEndpoint = import.meta.env.VITE_MAGENTO_GRAPHQL_URL?.trim()
const defaultCartunezStore = (import.meta.env.VITE_MAGENTO_STORE_CODE || 'default') === 'default' &&
  (!configuredEndpoint || configuredEndpoint.startsWith('https://shop.cartunez.in/'))
export const upiAddress = import.meta.env.VITE_CARTUNEZ_UPI_ID?.trim() ?? (defaultCartunezStore ? 'newcarstunez-1@okaxis' : '')

export function supportedPayment(method: PaymentMethod, total: Money) {
  return method.code === 'cashondelivery' ||
    (method.code === 'free' && total.value === 0) ||
    (method.code === 'banktransfer' && total.currency === 'INR' && total.value > 0 && /^[\w.-]+@[\w.-]+$/.test(upiAddress))
}

export function upiPaymentUrl(order: { number: string; total: Money }) {
  const fields = {
    pa: upiAddress,
    pn: 'Car Tunez',
    tr: order.number,
    tn: `Cartunez order ${order.number}`,
    am: order.total.value.toFixed(2),
    cu: 'INR',
  }
  const query = Object.entries(fields).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')
  return `upi://pay?${query}`
}

export interface Quote {
  id: string
  is_virtual: boolean
  available_payment_methods: PaymentMethod[]
  shipping_addresses: {
    available_shipping_methods: ShippingMethod[]
    selected_shipping_method: { carrier_code: string; method_code: string; price_excl_tax: Money } | null
  }[]
  itemsV2: { items: {
    product: { sku: string; name: string }
    quantity: number
    prices: { row_total: Money; row_total_including_tax: Money }
  }[] }
  prices: {
    grand_total: Money
    subtotal_excluding_tax: Money
    applied_taxes: { label: string; amount: Money }[]
    discounts: { label: string; amount: Money }[] | null
  }
}

export type SubmittedItem = Pick<CartItem, 'key' | 'quantity'>
export type CheckoutRecord =
  | { status: 'submitting'; cartId: string; payment: string; items: SubmittedItem[] }
  | { status: 'placed'; number: string; total: Money; payment: string; items: SubmittedItem[] }

export const checkoutKey = 'cartunez_checkout_order_v1'

export function readCheckout(): CheckoutRecord | null {
  try {
    const saved = JSON.parse(localStorage.getItem(checkoutKey) ?? 'null')
    if (saved && typeof saved.payment === 'string' && Array.isArray(saved.items)) {
      if (saved.status === 'submitting' && typeof saved.cartId === 'string') return saved
      if (saved.status === 'placed' && typeof saved.number === 'string' && typeof saved.total?.value === 'number' && typeof saved.total?.currency === 'string') return saved
    }
  } catch {
    return null
  }
  return null
}

export function saveCheckout(record: CheckoutRecord | null) {
  if (record) localStorage.setItem(checkoutKey, JSON.stringify(record))
  else localStorage.removeItem(checkoutKey)
}

export async function withCheckoutLock(action: () => Promise<void>) {
  if (navigator.locks) await navigator.locks.request(checkoutKey, action)
  else await action()
}

export const shippingKey = (method: { carrier_code: string; method_code: string | null }) =>
  `${method.carrier_code}:${method.method_code}`

const quoteFields = `
  id
  is_virtual
  available_payment_methods { code title }
  shipping_addresses {
    available_shipping_methods {
      carrier_code method_code carrier_title method_title available error_message
      amount { value currency }
      price_incl_tax { value currency }
    }
    selected_shipping_method {
      carrier_code method_code
      price_excl_tax { value currency }
    }
  }
  itemsV2(pageSize: 100) {
    items {
      product { sku name }
      quantity
      prices {
        row_total { value currency }
        row_total_including_tax { value currency }
      }
    }
  }
  prices {
    grand_total { value currency }
    subtotal_excluding_tax { value currency }
    applied_taxes { label amount { value currency } }
    discounts { label amount { value currency } }
  }
`

export function formatMoney({ value, currency }: Money) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(value)
}

export async function getIndianRegions() {
  const result = await magentoRequest<{ country: { available_regions: Region[] } }>(
    '{ country(id: "IN") { available_regions { id code name } } }',
  )
  return result.country.available_regions ?? []
}

export async function prepareQuote(items: CartItem[], details: CheckoutDetails, region: Region) {
  const quantities = new Map<string, number>()
  for (const item of items) {
    if (item.finish !== 'Standard' || item.size) {
      throw new Error(`Remove ${item.product.name} and add it again from the catalogue to select its current Magento SKU.`)
    }
    quantities.set(item.product.sku, (quantities.get(item.product.sku) ?? 0) + item.quantity)
  }

  const created = await magentoRequest<{ createGuestCart: { cart: { id: string } } }>(
    'mutation { createGuestCart { cart { id } } }',
  )
  const id = created.createGuestCart.cart.id
  const cartItems = [...quantities].map(([sku, quantity]) => ({ sku, quantity }))
  const added = await magentoRequest<{ addProductsToCart: {
    cart: { total_quantity: number; is_virtual: boolean }
    user_errors: { message: string }[]
  } }>(`mutation AddCheckoutItems($id: String!, $items: [CartItemInput!]!) {
    addProductsToCart(cartId: $id, cartItems: $items) {
      cart { total_quantity is_virtual }
      user_errors { message }
    }
  }`, { id, items: cartItems })
  const { cart, user_errors: errors } = added.addProductsToCart
  if (errors.length) throw new Error(errors.map(({ message }) => message).join(' '))
  if (cart.total_quantity !== items.reduce((total, item) => total + item.quantity, 0)) {
    throw new Error('Magento could not add every item. Review the cart and try again.')
  }

  await magentoRequest(`mutation SetCheckoutEmail($id: String!, $email: String!) {
    setGuestEmailOnCart(input: { cart_id: $id, email: $email }) { cart { id } }
  }`, { id, email: details.email.trim() })

  const address = {
    firstname: details.firstName.trim(),
    lastname: details.lastName.trim(),
    street: [details.address.trim()],
    city: details.city.trim(),
    postcode: details.postalCode.trim(),
    telephone: details.phone.trim(),
    region_id: region.id,
    region: region.code,
    country_code: 'IN',
    save_in_address_book: false,
  }

  if (!cart.is_virtual) {
    await magentoRequest(`mutation SetCheckoutShippingAddress($id: String!, $address: CartAddressInput!) {
      setShippingAddressesOnCart(input: { cart_id: $id, shipping_addresses: [{ address: $address }] }) {
        cart { id }
      }
    }`, { id, address })
  }

  const billing = await magentoRequest<{ setBillingAddressOnCart: { cart: Quote } }>(
    `mutation SetCheckoutBillingAddress($id: String!, $billing: BillingAddressInput!) {
      setBillingAddressOnCart(input: { cart_id: $id, billing_address: $billing }) {
        cart { ${quoteFields} }
      }
    }`, { id, billing: cart.is_virtual ? { address } : { same_as_shipping: true } },
  )
  return billing.setBillingAddressOnCart.cart
}

export async function chooseShipping(id: string, method: ShippingMethod) {
  const result = await magentoRequest<{ setShippingMethodsOnCart: { cart: Quote } }>(
    `mutation ChooseCheckoutShipping($id: String!, $method: ShippingMethodInput!) {
      setShippingMethodsOnCart(input: { cart_id: $id, shipping_methods: [$method] }) {
        cart { ${quoteFields} }
      }
    }`, { id, method: { carrier_code: method.carrier_code, method_code: method.method_code } },
  )
  return result.setShippingMethodsOnCart.cart
}

export async function choosePayment(id: string, code: string) {
  const result = await magentoRequest<{ setPaymentMethodOnCart: { cart: Quote } }>(
    `mutation ChooseCheckoutPayment($id: String!, $code: String!) {
      setPaymentMethodOnCart(input: { cart_id: $id, payment_method: { code: $code } }) {
        cart { ${quoteFields} }
      }
    }`, { id, code },
  )
  return result.setPaymentMethodOnCart.cart
}

export async function getCheckoutQuote(id: string) {
  const result = await magentoRequest<{ cart: Quote }>(
    `query RecoverCheckoutQuote($id: String!) { cart(cart_id: $id) { ${quoteFields} } }`,
    { id },
  )
  return result.cart
}

export class OrderRejected extends Error {}

export async function placeQuote(id: string, quotedTotal: Money) {
  try {
    const result = await magentoRequest<{ placeOrder: {
      orderV2: { number: string; total: { grand_total: Money } } | null
      errors: { code: string; message: string }[]
    } }>(`mutation PlaceCheckoutOrder($id: String!) {
      placeOrder(input: { cart_id: $id }) {
        orderV2 { number total { grand_total { value currency } } }
        errors { code message }
      }
    }`, { id })
    const { orderV2, errors } = result.placeOrder
    if (orderV2?.number) return { number: orderV2.number, total: orderV2.total?.grand_total ?? quotedTotal }
    const rejection = errors?.find(({ code }) =>
      ['GUEST_EMAIL_MISSING', 'UNABLE_TO_PLACE_ORDER'].includes(code),
    )
    if (rejection) throw new OrderRejected(rejection.message)
    throw new Error('Magento did not return an order number.')
  } catch (error) {
    if (!(error instanceof MagentoResponseError) || !/cannot query field "(orderV2|errors)" on type "PlaceOrderOutput"/i.test(error.message)) throw error
    // Validation rejected the entire request on older Magento releases, before the mutation ran.
    const result = await magentoRequest<{ placeOrder: { order: { order_number: string } | null } }>(
      `mutation PlaceCheckoutOrderLegacy($id: String!) {
        placeOrder(input: { cart_id: $id }) { order { order_number } }
      }`, { id },
    )
    if (!result.placeOrder.order?.order_number) throw new Error('Magento did not return an order number.')
    return { number: result.placeOrder.order.order_number, total: quotedTotal }
  }
}
