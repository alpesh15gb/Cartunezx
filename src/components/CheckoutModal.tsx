import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, ChevronDown, Clock3 } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { formatPrice } from '../data/products'
import { studio, whatsappHref } from '../data/studio'
import {
  choosePayment, chooseShipping, formatMoney, getCheckoutQuote, getIndianRegions, OrderRejected, placeQuote,
  prepareQuote, readCheckout, saveCheckout, shippingKey, supportedPayment, upiAddress, upiPaymentUrl, withCheckoutLock,
  type CheckoutRecord, type Money, type Quote, type Region, type ShippingMethod, type SubmittedItem,
} from '../lib/checkout'
import type { CartItem, CheckoutDetails } from '../types'
import { Modal } from './Modal'
import '../purchase.css'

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

type DetailGroup = 'contact' | 'address'

function DetailFields({ group, details, regions, update }: {
  group?: DetailGroup
  details: CheckoutDetails
  regions: Region[]
  update: (field: keyof CheckoutDetails, value: string) => void
}) {
  return <>
    {group !== 'address' && <>
      <div className="form-row">
        <label>Email address<input type="email" required autoComplete="email" value={details.email} onChange={(event) => update('email', event.target.value)} /></label>
        <label>Phone<input type="tel" required autoComplete="tel" value={details.phone} onChange={(event) => update('phone', event.target.value)} /></label>
      </div>
      <div className="form-row">
        <label>First name<input required autoComplete="given-name" value={details.firstName} onChange={(event) => update('firstName', event.target.value)} /></label>
        <label>Last name<input required autoComplete="family-name" value={details.lastName} onChange={(event) => update('lastName', event.target.value)} /></label>
      </div>
    </>}
    {group !== 'contact' && <>
      <label>Street address<input required autoComplete="street-address" value={details.address} onChange={(event) => update('address', event.target.value)} /></label>
      <div className="form-row">
        <label>City<input required autoComplete="address-level2" value={details.city} onChange={(event) => update('city', event.target.value)} /></label>
        <label>PIN code<input required autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" title="Enter a six-digit Indian PIN code" value={details.postalCode} onChange={(event) => update('postalCode', event.target.value)} /></label>
      </div>
      <label>State or union territory<select required autoComplete="address-level1" value={details.state} onChange={(event) => update('state', event.target.value)}>
        <option value="">{regions.length ? 'Select your state' : 'Select a state'}</option>
        {regions.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}
      </select></label>
    </>}
  </>
}

function sameMoney(first: Money, second: Money) {
  return first.currency === second.currency && first.value === second.value
}

function checkoutError(error: unknown) {
  return error instanceof TypeError || (error instanceof DOMException && error.name === 'AbortError')
    ? 'The store did not respond. Check your connection and try again.'
    : error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function OrderReceipt({ order, onDone }: { order: Extract<CheckoutRecord, { status: 'placed' }>; onDone: () => void }) {
  const receiptTitle = useRef<HTMLHeadingElement>(null)
  useEffect(() => { receiptTitle.current?.focus() }, [])
  const awaitingUpi = order.payment === 'banktransfer'
  const payUrl = awaitingUpi && supportedPayment({ code: order.payment, title: '' }, order.total) ? upiPaymentUrl(order) : ''
  const message = `Hi Cartunez, I have made a UPI payment for Cartunez order #${order.number}. I will attach the payment receipt.`
  return (
    <div className="order-success">
      <div className="success-icon">{awaitingUpi ? <Clock3 size={40} /> : <CheckCircle2 size={40} />}</div>
      <h3 ref={receiptTitle} tabIndex={-1}>Order #{order.number}</h3>
      <p>{awaitingUpi ? 'Open your UPI app or scan the code to pay Car Tunez. Already paid? Send your receipt so the studio can confirm the transfer.' : order.payment === 'cashondelivery' ? 'Pay when you receive your order.' : 'Your order is confirmed. No payment is due.'}</p>
      <div className="request-summary">
        <span>{awaitingUpi ? 'UPI transfer amount' : order.payment === 'cashondelivery' ? 'Amount due on receipt' : 'Order total'}</span>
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
  const [draft, setDraft] = useState(initialDetails)
  const [editing, setEditing] = useState<DetailGroup | null>(null)
  const [regions, setRegions] = useState<Region[]>([])
  const [regionError, setRegionError] = useState('')
  const [regionAttempt, setRegionAttempt] = useState(0)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [recovered, setRecovered] = useState<Quote | null>(null)
  const [payment, setPayment] = useState('')
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const operation = useRef(false)
  const errorMessage = useRef<HTMLParagraphElement>(null)
  const reviewHeading = useRef<HTMLHeadingElement>(null)
  const editForm = useRef<HTMLFormElement>(null)
  const shippingAddress = quote?.shipping_addresses[0]
  const shipping = shippingAddress?.selected_shipping_method
  const methods = shippingAddress?.available_shipping_methods ?? []
  const readyToPay = quote && (quote.is_virtual || shipping)
  const payments = readyToPay ? quote.available_payment_methods.filter((method) => supportedPayment(method, quote.prices.grand_total)) : []
  const selectedPayment = payments.find((method) => method.code === payment)
  const selectedDelivery = methods.find((method) => shipping && shippingKey(method) === shippingKey(shipping))

  useEffect(() => {
    if (error) errorMessage.current?.focus()
  }, [error])

  const reviewing = Boolean(quote) && !record
  useEffect(() => {
    if (editing) editForm.current?.querySelector('input')?.focus()
    else if (reviewing) reviewHeading.current?.focus()
  }, [editing, reviewing])

  useEffect(() => {
    if (record) return
    let active = true
    getIndianRegions().then((list) => {
      if (active && list.length) setRegions(list)
      else if (active) setRegionError('States could not be loaded. Try again to continue.')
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
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function startEditing(group: DetailGroup) {
    setDraft(details)
    setEditing(group)
    setError('')
  }

  function getRates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (editing && draft === details) {
      setEditing(null)
      setError('')
      return
    }
    const region = regions.find((candidate) => String(candidate.id) === draft.state)
    if (!region || !items.length) return
    void run(async () => {
      // Recalculate available methods against the new address before keeping a prior selection.
      let next = await prepareQuote(items, draft, region)
      const previousMethod = shipping && next.shipping_addresses[0]?.available_shipping_methods.find(
        (method) => method.available && method.method_code && shippingKey(method) === shippingKey(shipping),
      )
      if (previousMethod) next = await chooseShipping(next.id, previousMethod)
      setDetails(draft)
      setQuote(next)
      setPayment((current) => next.available_payment_methods.some((method) => method.code === current && supportedPayment(method, next.prices.grand_total)) ? current : '')
      setEditing(null)
    })
  }

  function selectShipping(method: ShippingMethod) {
    if (!quote) return
    void run(async () => {
      const next = await chooseShipping(quote.id, method)
      setQuote(next)
      setPayment((current) => next.available_payment_methods.some((choice) => choice.code === current && supportedPayment(choice, next.prices.grand_total)) ? current : '')
    })
  }

  function submitOrder() {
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
        setError('Your order total changed. Review the updated total before placing your order.')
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
        throw new Error('We could not confirm whether this cart is still open. Check your email or contact Cartunez for the order status.')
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
  const errorFeedback = error && <p ref={errorMessage} tabIndex={-1} className="checkout-error" role="alert">{error}</p>
  return (
    <Modal title={title} onClose={close} wide className="checkout-modal">
      {record?.status === 'placed' ? <OrderReceipt order={record} onDone={() => finish(record)} /> : record ? (
        <div className="order-success">
          <div className="success-icon"><Clock3 size={40} /></div>
          <h3>Order confirmation is unavailable</h3>
          <p>Your order may already be placed. Check your email for the order number or contact the studio before trying to order again.</p>
          {recovered
            ? <button className="button button-primary" disabled={busy} onClick={() => checkPending(record, true)}>Retry the same cart · {formatMoney(recovered.prices.grand_total)}</button>
            : <button className="button button-primary" disabled={busy} onClick={() => checkPending(record, false)}>{busy ? 'Checking your cart…' : 'Check if this cart is still open'}</button>}
          {errorFeedback}
          <a className="text-link" href={`tel:${studio.phone}`}>Call Cartunez</a>
        </div>
      ) : (
        <div className="checkout-layout">
          <aside className="checkout-summary">
            <h3>Order summary</h3>
            <button className="summary-toggle" type="button" aria-expanded={summaryOpen} aria-controls="checkout-breakdown" onClick={() => setSummaryOpen(!summaryOpen)}>
              <span>Order summary <ChevronDown size={16} /></span>
              <strong>{readyToPay ? 'Total' : 'Estimated'} {quote ? formatMoney(quote.prices.grand_total) : formatPrice(subtotal)}</strong>
            </button>
            <div id="checkout-breakdown">
              <div className="checkout-items">
                {quote ? quote.itemsV2.items.map((item) => (
                  <div className="checkout-item quoted" key={item.product.sku}><div><strong>{item.product.name}</strong><small>Qty {item.quantity}</small></div><b>{formatMoney(item.prices.row_total_including_tax)}</b></div>
                )) : items.map((item) => (
                  <div className="checkout-item" key={item.key}>{item.product.image && <span className="checkout-item-art"><img src={item.product.image} alt="" /></span>}<div><strong>{item.product.name}</strong><small>Qty {item.quantity}</small></div><b>{formatPrice(item.product.price * item.quantity)}</b></div>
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
              ) : <div className="summary-lines"><p><span>Estimated subtotal</span><b>{formatPrice(subtotal)}</b></p><p>You’ll see the confirmed prices, tax and delivery before placing your order.</p></div>}
            </div>
          </aside>
          <div className="checkout-form-area" aria-busy={busy}>
            <ol className="purchase-steps" aria-label="Checkout progress">
              <li aria-current={!quote ? 'step' : undefined}>1. Your details</li>
              <li aria-current={quote ? 'step' : undefined}>2. Delivery &amp; payment</li>
            </ol>
            {!quote ? (
              <form onSubmit={getRates}><fieldset className="checkout-details-fields" disabled={busy}>
                <h3>Contact and address</h3>
                <p className="purchase-help">Enter your details for this order. Delivery and pickup options are shown for your PIN code in India.</p>
                <DetailFields details={draft} regions={regions} update={update} />
                {regionError && <div className="checkout-error" role="alert">{regionError} <button type="button" className="text-link" onClick={() => { setRegionError(''); setRegionAttempt((count) => count + 1) }}>Reload states</button></div>}
                <button className="button button-primary button-full" type="submit" disabled={busy || !regions.length || !items.length}>{busy ? 'Checking your cart…' : 'Continue to delivery & payment'} <ArrowRight size={17} /></button>
              </fieldset></form>
            ) : (
              <div className="review-step">
                <h3 ref={reviewHeading} tabIndex={-1}>Review your order</h3>
                <div className="review-details">
                  {(['contact', 'address'] as const).map((group) => (
                    <section key={group} className="purchase-review-group" aria-label={group === 'contact' ? 'Contact details' : 'Address details'}>
                      <div className="purchase-review-heading">
                        <h4>{group === 'contact' ? 'Contact' : quote.is_virtual ? 'Billing address' : 'Order address'}</h4>
                        {!editing && <button type="button" disabled={busy} onClick={() => startEditing(group)} aria-label={`Edit ${group}`}>Edit</button>}
                      </div>
                      {editing === group ? (
                        <form ref={editForm} onSubmit={getRates}><fieldset className="checkout-details-fields" disabled={busy}>
                          <DetailFields group={group} details={draft} regions={regions} update={update} />
                          {errorFeedback}
                          <div className="purchase-edit-actions">
                            <button type="submit" className="button button-primary">{busy ? 'Updating…' : 'Save changes'}</button>
                            <button type="button" className="button button-outline" onClick={() => { setEditing(null); setError('') }}>Cancel</button>
                          </div>
                        </fieldset></form>
                      ) : group === 'contact' ? (
                        <p><strong>{details.firstName} {details.lastName}</strong><br />{details.email}<br />{details.phone}</p>
                      ) : (
                        <p>{details.address}<br />{details.city}, {regions.find((region) => String(region.id) === details.state)?.name} {details.postalCode}</p>
                      )}
                    </section>
                  ))}
                </div>
                {!quote.is_virtual && (
                  <>
                    <h3 id="checkout-delivery-title">Delivery or pickup</h3>
                    <div className="delivery-options" role="group" aria-labelledby="checkout-delivery-title">
                      {methods.filter((method) => method.available && method.method_code).map((method) => {
                        const selected = shipping && shippingKey(shipping) === shippingKey(method)
                        return <button type="button" key={shippingKey(method)} disabled={busy || Boolean(editing)} className={selected ? 'selected' : ''} aria-pressed={Boolean(selected)} onClick={() => selectShipping(method)}>
                          <i aria-hidden="true" /><span><strong>{method.method_title || method.carrier_title}</strong>{method.method_title && method.method_title !== method.carrier_title && <small>{method.carrier_title}</small>}</span>
                          <b>{method.price_incl_tax.value ? formatMoney(method.price_incl_tax) : 'Free'}</b>
                        </button>
                      })}
                    </div>
                    {!methods.some((method) => method.available && method.method_code) && <p className="checkout-error" role="alert">{methods.find((method) => method.error_message)?.error_message || 'No delivery options are available for this address and cart. Check the address or call Cartunez.'}</p>}
                  </>
                )}
                {readyToPay && (
                  <>
                    <h3 id="checkout-payment-title">Payment</h3>
                    <div className="payment-options" role="group" aria-labelledby="checkout-payment-title">
                      {payments.map((method) => <button type="button" key={method.code} disabled={busy || Boolean(editing)} className={payment === method.code ? 'selected' : ''} aria-pressed={payment === method.code} onClick={() => setPayment(method.code)}>
                        <i aria-hidden="true" /><span><strong>{method.code === 'banktransfer' ? 'UPI transfer' : method.title}</strong>
                          {method.code === 'banktransfer' && <small>Pay in your UPI app after placing the order, then send the receipt to Cartunez for confirmation.</small>}
                        </span>
                      </button>)}
                    </div>
                    {!payments.length && <p className="checkout-error" role="alert">No payment methods are available for this cart.</p>}
                  </>
                )}
              </div>
            )}
            {!editing && errorFeedback}
          </div>
          {quote && selectedPayment && !editing && <div className="purchase-submit-bar">
            <div className="purchase-final-review">
              {selectedDelivery && <span>{selectedDelivery.method_title || selectedDelivery.carrier_title}</span>}
              <strong>{selectedPayment.code === 'banktransfer' ? 'Pay by UPI after placing the order' : selectedPayment.code === 'cashondelivery' ? 'Pay when you receive the order' : 'No payment due'}</strong>
            </div>
            <button className="button button-primary" disabled={busy} onClick={submitOrder}>
              {busy ? 'Updating checkout…' : 'Place order · ' + formatMoney(quote.prices.grand_total)} <ArrowRight size={17} />
            </button>
          </div>}
        </div>
      )}
    </Modal>
  )
}
