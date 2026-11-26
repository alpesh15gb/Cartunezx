import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, CreditCard, Truck } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { formatPrice, getProductImage } from '../data/products'
import { studio, whatsappHref } from '../data/studio'
import {
  choosePayment, chooseShipping, formatMoney, getCheckoutQuote, getIndianRegions, OrderRejected, placeQuote,
  prepareQuote, readCheckout, saveCheckout, shippingKey, supportedPayment, upiAddress, upiPaymentUrl, withCheckoutLock,
  type CheckoutRecord, type Money, type Quote, type Region, type ShippingMethod, type SubmittedItem,
} from '../lib/checkout'
import type { CartItem, CheckoutDetails } from '../types'
import { Modal } from './Modal'

interface CheckoutModalProps {
  items: CartItem[]
  subtotal: number
  onClose: () => void
  onComplete: (items: SubmittedItem[]) => void
}

const initialDetails: CheckoutDetails = {
  email: '', phone: '', firstName: '', lastName: '', address: '', city: '',
  state: '', postalCode: '', country: 'India',
}

function sameMoney(first: Money, second: Money) {
  return first.currency === second.currency && first.value === second.value
}

function checkoutError(error: unknown) {
  return error instanceof TypeError || (error instanceof DOMException && error.name === 'AbortError')
    ? 'Magento did not respond. Check your connection and try again.'
    : error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function OrderReceipt({ order, onDone }: { order: Extract<CheckoutRecord, { status: 'placed' }>; onDone: () => void }) {
  const awaitingUpi = order.payment === 'banktransfer'
  const payUrl = awaitingUpi && supportedPayment({ code: order.payment, title: '' }, order.total) ? upiPaymentUrl(order) : ''
  const message = `Hi Cartunez, I have made a UPI payment for Magento order #${order.number}. I will attach the payment receipt.`
  return (
    <div className="order-success">
      <div className="success-icon">{awaitingUpi ? <Clock3 size={40} /> : <CheckCircle2 size={40} />}</div>
      <h3>Order #{order.number}</h3>
      <p>{awaitingUpi ? 'Scan the QR code or open your UPI app to pay Car Tunez. After paying, send your receipt so the studio can confirm payment.' : order.payment === 'cashondelivery' ? 'Your order is in Magento. Pay when you receive it.' : 'Your order is in Magento and no payment is due.'}</p>
      <div className="request-summary">
        <span>{awaitingUpi ? 'Awaiting UPI payment' : order.payment === 'cashondelivery' ? 'Amount due on receipt' : 'Order total'}</span>
        <strong>{formatMoney(order.total)}</strong>
      </div>
      {payUrl && (
        <div className="upi-payment">
          <QRCodeSVG value={payUrl} size={168} marginSize={4} title="Scan with a UPI app to pay this Cartunez order" />
          <span>Payee UPI ID <strong>{upiAddress}</strong></span>
          <a className="button button-primary" href={payUrl}>Open UPI app <ArrowRight size={17} /></a>
          <a className="text-link" href={whatsappHref(message)} target="_blank" rel="noreferrer">Send payment receipt to Cartunez</a>
        </div>
      )}
      {awaitingUpi && !payUrl && <a className="button button-outline" href={`tel:${studio.phone}`}>Call Cartunez for payment details</a>}
      <button className={awaitingUpi ? 'button button-outline' : 'button button-primary'} onClick={onDone}>Done</button>
    </div>
  )
}

export function CheckoutModal({ items, subtotal, onClose, onComplete }: CheckoutModalProps) {
  const [record, setRecord] = useState(readCheckout)
  const [details, setDetails] = useState(initialDetails)
  const [regions, setRegions] = useState<Region[]>([])
  const [regionError, setRegionError] = useState('')
  const [regionAttempt, setRegionAttempt] = useState(0)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [recovered, setRecovered] = useState<Quote | null>(null)
  const [payment, setPayment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const operation = useRef(false)
  const shippingAddress = quote?.shipping_addresses[0]
  const shipping = shippingAddress?.selected_shipping_method
  const methods = shippingAddress?.available_shipping_methods ?? []
  const readyToPay = quote && (quote.is_virtual || shipping)
  const payments = readyToPay ? quote.available_payment_methods.filter((method) => supportedPayment(method, quote.prices.grand_total)) : []

  useEffect(() => {
    if (record) return
    let active = true
    getIndianRegions().then((list) => {
      if (active) setRegions(list)
    }).catch((error) => {
      if (active) setRegionError(checkoutError(error))
    })
    return () => { active = false }
  }, [record, regionAttempt])

  async function run(action: () => Promise<void>) {
    if (operation.current) return
    operation.current = true
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (error) {
      setError(checkoutError(error))
    } finally {
      operation.current = false
      setBusy(false)
    }
  }

  function update(field: keyof CheckoutDetails, value: string) {
    setDetails((current) => ({ ...current, [field]: value }))
  }

  function getRates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const region = regions.find((candidate) => String(candidate.id) === details.state)
    if (!region || !items.length) return
    void run(async () => {
      setQuote(await prepareQuote(items, details, region))
      setPayment('')
    })
  }

  function selectShipping(method: ShippingMethod) {
    if (!quote) return
    void run(async () => {
      setQuote(await chooseShipping(quote.id, method))
      setPayment('')
    })
  }

  function submitOrder() {
    const selectedPayment = payments.find(({ code }) => code === payment)
    if (!quote || !selectedPayment) return
    const reviewed = quote
    const paymentCode = selectedPayment.code
    void run(() => withCheckoutLock(async () => {
      const existing = readCheckout()
      if (existing) {
        setRecord(existing)
        return
      }
      const updated = await choosePayment(reviewed.id, paymentCode)
      setQuote(updated)
      if (!sameMoney(updated.prices.grand_total, reviewed.prices.grand_total)) {
        setError('Your Magento total changed. Review the updated total before placing your order.')
        return
      }
      await placeOrder(updated, {
        status: 'submitting', cartId: updated.id, payment: paymentCode,
        items: items.map(({ key, quantity }) => ({ key, quantity })),
      })
    }))
  }

  async function placeOrder(current: Quote, attempt: Extract<CheckoutRecord, { status: 'submitting' }>) {
    saveCheckout(attempt)
    let result
    try {
      result = await placeQuote(current.id, current.prices.grand_total)
    } catch (error) {
      if (error instanceof OrderRejected && !record) {
        saveCheckout(null)
        throw error
      }
      setRecord(attempt)
      setRecovered(null)
      if (error instanceof OrderRejected) throw error
      return
    }
    const receipt: CheckoutRecord = { status: 'placed', ...result, payment: attempt.payment, items: attempt.items }
    setRecord(receipt)
    saveCheckout(receipt)
  }

  function checkPending(attempt: Extract<CheckoutRecord, { status: 'submitting' }>, retry: boolean) {
    void run(() => withCheckoutLock(async () => {
      const existing = readCheckout()
      if (existing?.status !== 'submitting' || existing.cartId !== attempt.cartId) {
        setRecord(existing)
        setRecovered(null)
        return
      }
      let current
      try {
        current = await getCheckoutQuote(attempt.cartId)
      } catch {
        setRecovered(null)
        throw new Error('Magento could not confirm that this cart is still open. Check your email or contact Cartunez for the order status.')
      }
      if (!current.available_payment_methods.some((method) => method.code === attempt.payment && supportedPayment(method, current.prices.grand_total))) {
        setRecovered(null)
        throw new Error('The payment method for this cart is no longer available. Contact Cartunez for help.')
      }
      if (!retry || !recovered || !sameMoney(current.prices.grand_total, recovered.prices.grand_total)) {
        setRecovered(current)
        return
      }
      await placeOrder(current, attempt)
    }))
  }

  function finish(order: Extract<CheckoutRecord, { status: 'placed' }>) {
    saveCheckout(null)
    onComplete(order.items)
  }

  function close() {
    if (!operation.current) onClose()
  }

  const title = record?.status === 'placed' ? 'Order received' : record ? 'Check your order status' : 'Checkout'
  return (
    <Modal title={title} eyebrow="Cartunez shop" onClose={close} wide className="checkout-modal">
      {record?.status === 'placed' ? <OrderReceipt order={record} onDone={() => finish(record)} /> : record ? (
        <div className="order-success">
          <div className="success-icon"><Clock3 size={40} /></div>
          <h3>Order confirmation is unavailable</h3>
          <p>Magento may have received this order. Check your email for the order number or contact the studio before trying to order again.</p>
          {recovered
            ? <button className="button button-primary" disabled={busy} onClick={() => checkPending(record, true)}>Retry the same cart · {formatMoney(recovered.prices.grand_total)}</button>
            : <button className="button button-primary" disabled={busy} onClick={() => checkPending(record, false)}>{busy ? 'Checking Magento…' : 'Check if this cart is still open'}</button>}
          {error && <p className="checkout-error" role="alert">{error}</p>}
          <a className="text-link" href={`tel:${studio.phone}`}>Call Cartunez</a>
        </div>
      ) : (
        <div className="checkout-layout">
          <div className="checkout-form-area" aria-busy={busy}>
            <div className="checkout-steps"><span className={quote ? 'complete' : 'active'}>1 Your details</span><i /><span className={quote ? 'active' : ''}>2 Delivery & payment</span></div>
            {!quote ? (
              <form onSubmit={getRates}><fieldset className="checkout-details-fields" disabled={busy}>
                <h3>Contact and address</h3>
                <div className="form-row">
                  <label>Email address<input type="email" required autoComplete="email" value={details.email} onChange={(event) => update('email', event.target.value)} /></label>
                  <label>Phone<input type="tel" required autoComplete="tel" value={details.phone} onChange={(event) => update('phone', event.target.value)} /></label>
                </div>
                <div className="form-row">
                  <label>First name<input required autoComplete="given-name" value={details.firstName} onChange={(event) => update('firstName', event.target.value)} /></label>
                  <label>Last name<input required autoComplete="family-name" value={details.lastName} onChange={(event) => update('lastName', event.target.value)} /></label>
                </div>
                <label>Street address<input required autoComplete="street-address" value={details.address} onChange={(event) => update('address', event.target.value)} /></label>
                <div className="form-row">
                  <label>City<input required autoComplete="address-level2" value={details.city} onChange={(event) => update('city', event.target.value)} /></label>
                  <label>State or union territory<select required autoComplete="address-level1" value={details.state} onChange={(event) => update('state', event.target.value)}>
                    <option value="">{regions.length ? 'Select your state' : 'Loading states…'}</option>
                    {regions.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}
                  </select></label>
                </div>
                <div className="form-row">
                  <label>PIN code<input required autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" value={details.postalCode} onChange={(event) => update('postalCode', event.target.value)} /></label>
                  <label>Country<input value="India" readOnly /></label>
                </div>
                {regionError && <div className="checkout-error" role="alert">{regionError} <button type="button" className="text-link" onClick={() => { setRegionError(''); setRegionAttempt((count) => count + 1) }}>Reload states</button></div>}
                <button className="button button-primary button-full" type="submit" disabled={busy || !regions.length || !items.length}>{busy ? 'Checking your cart…' : 'Continue to delivery & payment'} <ArrowRight size={17} /></button>
              </fieldset></form>
            ) : (
              <div className="review-step">
                <button type="button" className="back-link" disabled={busy} onClick={() => { setQuote(null); setPayment(''); setError('') }}><ArrowLeft size={15} /> Edit contact and address</button>
                <div className="review-block"><span>Contact</span><strong>{details.firstName} {details.lastName}</strong><p>{details.email} · {details.phone}</p></div>
                <div className="review-block"><span>{quote.is_virtual ? 'Billing address' : 'Address'}</span><strong>{details.address}</strong><p>{details.city}, {regions.find((region) => String(region.id) === details.state)?.name} {details.postalCode}</p></div>
                {!quote.is_virtual && (
                  <>
                    <h3>Delivery or pickup</h3>
                    <div className="delivery-options">
                      {methods.filter((method) => method.available && method.method_code).map((method) => {
                        const selected = shipping && shippingKey(shipping) === shippingKey(method)
                        return <button type="button" key={shippingKey(method)} disabled={busy} className={selected ? 'selected' : ''} aria-pressed={Boolean(selected)} onClick={() => selectShipping(method)}>
                          <Truck size={18} /><span><strong>{method.method_title || method.carrier_title}</strong>{method.method_title && method.method_title !== method.carrier_title && <small>{method.carrier_title}</small>}</span>
                          <b>{method.price_incl_tax.value ? formatMoney(method.price_incl_tax) : 'Free'}</b>
                        </button>
                      })}
                    </div>
                    {!methods.some((method) => method.available && method.method_code) && <p className="checkout-error" role="alert">{methods.find((method) => method.error_message)?.error_message || 'Magento has no delivery options for this address and cart. Check the address or call Cartunez.'}</p>}
                  </>
                )}
                {readyToPay && (
                  <>
                    <h3>Payment</h3>
                    <div className="payment-options">
                      {payments.map((method) => <button type="button" key={method.code} disabled={busy} className={payment === method.code ? 'selected' : ''} aria-pressed={payment === method.code} onClick={() => setPayment(method.code)}>
                        <CreditCard size={18} /><span><strong>{method.title}</strong>{method.code === 'banktransfer' && <small>Pay in your UPI app after placing the order. Cartunez confirms the transfer.</small>}</span><i />
                      </button>)}
                    </div>
                    {!payments.length && <p className="checkout-error" role="alert">Magento did not return a supported payment method for this cart.</p>}
                    <button className="button button-primary button-full" disabled={busy || !payment} onClick={submitOrder}>
                      {busy ? 'Updating checkout…' : 'Place order · ' + formatMoney(quote.prices.grand_total)} <ArrowRight size={17} />
                    </button>
                  </>
                )}
              </div>
            )}
            {error && <p className="checkout-error" role="alert">{error}</p>}
          </div>
          <aside className="checkout-summary">
            <h3>Order summary</h3>
            <div className="checkout-items">
              {quote ? quote.itemsV2.items.map((item) => (
                <div className="checkout-item quoted" key={item.product.sku}><div><strong>{item.product.name}</strong><small>Qty {item.quantity}</small></div><b>{formatMoney(item.prices.row_total_including_tax)}</b></div>
              )) : items.map((item) => (
                <div className="checkout-item" key={item.key}><span className="checkout-item-art"><img src={getProductImage(item.product)} alt="" /></span><div><strong>{item.product.name}</strong><small>Qty {item.quantity}</small></div><b>{formatPrice(item.product.price * item.quantity)}</b></div>
              ))}
            </div>
            {quote ? (
              <div className="summary-lines" aria-live="polite">
                <p><span>Subtotal before tax</span><b>{formatMoney(quote.prices.subtotal_excluding_tax)}</b></p>
                {!quote.is_virtual && <p><span>Delivery before tax</span><b>{shipping ? formatMoney(shipping.price_excl_tax) : 'Select delivery'}</b></p>}
                {quote.prices.applied_taxes.map((tax) => <p key={tax.label}><span>{tax.label}</span><b>{formatMoney(tax.amount)}</b></p>)}
                {quote.prices.discounts?.map((discount) => <p key={discount.label}><span>{discount.label}</span><b>{formatMoney(discount.amount)}</b></p>)}
                <p className="summary-total"><span>{readyToPay ? 'Total' : 'Current total'}</span><b>{formatMoney(quote.prices.grand_total)}</b></p>
              </div>
            ) : <div className="summary-lines"><p><span>Estimated subtotal</span><b>{formatPrice(subtotal)}</b></p><p>Magento confirms prices, tax and delivery at the next step.</p></div>}
          </aside>
        </div>
      )}
    </Modal>
  )
}
