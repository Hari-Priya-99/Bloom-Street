import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartSummary } from '../components/cart/CartSummary.jsx'
import { AddressForm, emptyAddress } from '../components/checkout/AddressForm.jsx'
import { AddressList } from '../components/checkout/AddressList.jsx'
import { PaymentOptions } from '../components/checkout/PaymentOptions.jsx'
import { ShippingOptions } from '../components/checkout/ShippingOptions.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { Field } from '../components/common/Field.jsx'
import { useLive } from '../hooks/useLive.js'
import { clean, isPincode, normalizePhone, validateCheckout } from '../domain/validators.js'
import { useTitle } from '../hooks/useTitle.js'
import { currentUser, listAddresses, placeOrder, quoteBasket, readCart, refreshCart, refreshUser } from '../services/session.js'

export default function CheckoutPage() {
  useTitle('Checkout')
  const navigate = useNavigate()
  const user = useLive(currentUser)
  const cart = useLive(readCart)
  const [ready, setReady] = useState(false)
  const [contact, setContact] = useState({ fullName: '', email: '', phone: '' })
  const [addresses, setAddresses] = useState([])
  const [addressMode, setAddressMode] = useState('new')
  const [addressId, setAddressId] = useState('')
  const [address, setAddress] = useState(emptyAddress)
  const [saveAddress, setSaveAddress] = useState(true)
  const [chosenMethod, setChosenMethod] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [priced, setPriced] = useState({ error: null, quote: null, methods: [] })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [filledUser, setFilledUser] = useState('')

  useEffect(() => {
    let cancel = false
    Promise.all([refreshCart(), refreshUser()]).finally(() => {
      if (!cancel) setReady(true)
    })
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    if (!user || filledUser === user.userId) return undefined
    let cancel = false
    listAddresses()
      .then((saved) => {
        if (cancel) return
        setFilledUser(user.userId)
        setContact({ fullName: user.name || '', email: user.email || '', phone: user.phone || '' })
        setAddresses(saved)
        const preferred = saved.find((item) => item.isDefault) || saved[0]
        if (preferred) {
          setAddressMode('saved')
          setAddressId(preferred.addressId)
        }
      })
      .catch(() => {
        if (cancel) return
        setFilledUser(user.userId)
        setContact({ fullName: user.name || '', email: user.email || '', phone: user.phone || '' })
      })
    return () => {
      cancel = true
    }
  }, [user, filledUser])

  const savedAddress = addresses.find((item) => item.addressId === addressId)
  const activeAddress = addressMode === 'saved' && savedAddress ? savedAddress : address
  const pincode = activeAddress.pincode || ''
  const pinReady = isPincode(pincode)
  const cartKey = cart.items.map((item) => `${item.productId}:${item.quantity}`).join('|')
  const couponCode = cart.coupon?.code || ''

  useEffect(() => {
    if (!ready || !cart.items.length || !pinReady) return undefined
    let cancel = false
    quoteBasket({ pincode, shippingMethodId: chosenMethod }).then((result) => {
      if (!cancel) setPriced(result)
    })
    return () => {
      cancel = true
    }
  }, [ready, cart.items.length, cartKey, couponCode, pinReady, pincode, chosenMethod])

  const delivery = ready && cart.items.length && pinReady ? priced : { error: null, quote: null, methods: [] }
  const shippingMethodId = delivery.methods.some((method) => method.methodId === chosenMethod) ? chosenMethod : delivery.methods[0]?.methodId || ''
  const setContactField = (key) => (event) => setContact({ ...contact, [key]: event.target.value })

  async function submit(event) {
    event.preventDefault()
    const usingSaved = addressMode === 'saved' && addressId
    const check = validateCheckout({
      ...contact,
      addressMode: usingSaved ? 'saved' : 'new',
      addressId,
      address,
      shippingMethodId,
      paymentMethod,
    })
    setErrors(check.errors)
    if (!check.ok) {
      setFormError('Check the highlighted fields.')
      return
    }
    if (delivery.error || !delivery.quote) {
      setFormError(delivery.error || 'Enter a PIN code we can deliver to.')
      return
    }
    setSubmitting(true)
    setFormError('')
    try {
      const chosen = usingSaved ? savedAddress : address
      const order = await placeOrder({
        fullName: contact.fullName,
        email: contact.email,
        phone: contact.phone,
        pincode: chosen.pincode,
        shippingMethodId,
        paymentMethod,
        saveAddress: Boolean(user && !usingSaved && saveAddress),
        address: {
          fullName: clean(chosen.fullName),
          phone: normalizePhone(chosen.phone),
          line1: clean(chosen.line1),
          line2: clean(chosen.line2),
          city: clean(chosen.city),
          state: clean(chosen.state),
          pincode: clean(chosen.pincode),
        },
      })
      navigate(`/orders/${order.orderId}${user ? '' : `?phone=${encodeURIComponent(contact.phone)}`}`)
    } catch (err) {
      setFormError(err.message)
      if (err.details?.fields) setErrors((current) => ({ ...current, ...err.details.fields }))
    } finally {
      setSubmitting(false)
    }
  }

  if (!ready) {
    return (
      <div className="shop-wrap py-10">
        <p className="text-ink/70">Loading your basket…</p>
      </div>
    )
  }

  if (!cart.items.length) {
    return (
      <div className="shop-wrap py-10">
        <EmptyState
          title="Nothing to check out"
          body="Add a bouquet or a function package before you enter an address."
          action={
            <Link to="/shop" className="btn-ink">
              Shop flowers
            </Link>
          }
        />
      </div>
    )
  }

  const summary = delivery.quote || cart
  const flowersOnlyNote = cart.items.every((item) => item.kind === 'decoration')

  return (
    <div className="shop-wrap py-10">
      <h1 className="font-serif text-4xl">Checkout</h1>
      <p className="mt-2 max-w-2xl text-ink/75">
        Demo only. Choosing UPI, card, or cash on delivery does not charge you. Card and UPI details stay on this page.
      </p>
      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]" noValidate>
        <div className="grid gap-8">
          <section className="grid gap-4">
            <h2 className="font-serif text-2xl">Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={errors.fullName}>
                <input className="field" value={contact.fullName} onChange={setContactField('fullName')} autoComplete="name" />
              </Field>
              <Field label="Email" error={errors.email}>
                <input className="field" type="email" value={contact.email} onChange={setContactField('email')} autoComplete="email" />
              </Field>
              <Field label="Mobile" error={errors.phone}>
                <input className="field" value={contact.phone} onChange={setContactField('phone')} inputMode="numeric" autoComplete="tel" />
              </Field>
            </div>
          </section>

          <section className="grid gap-4">
            <h2 className="font-serif text-2xl">{flowersOnlyNote ? 'Contact address' : 'Delivery address'}</h2>
            {user && addresses.length > 0 && (
              <div className="flex gap-4 text-sm font-semibold">
                <label className="flex items-center gap-2">
                  <input type="radio" name="address-mode" checked={addressMode === 'saved'} onChange={() => setAddressMode('saved')} />
                  Saved address
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="address-mode" checked={addressMode === 'new'} onChange={() => setAddressMode('new')} />
                  New address
                </label>
              </div>
            )}
            {addressMode === 'saved' && addresses.length > 0 ? (
              <AddressList addresses={addresses} selectedId={addressId} onSelect={setAddressId} />
            ) : (
              <>
                <AddressForm value={address} onChange={setAddress} errors={errors} />
                {user && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={saveAddress} onChange={(event) => setSaveAddress(event.target.checked)} />
                    Save this address to my account
                  </label>
                )}
              </>
            )}
            {errors.addressId && <p className="field-error">{errors.addressId}</p>}
          </section>

          <ShippingOptions methods={delivery.methods} value={shippingMethodId} onChange={setChosenMethod} loading={false} error={delivery.error ? { message: delivery.error } : null} />
          {errors.shippingMethodId && <p className="field-error">{errors.shippingMethodId}</p>}
          <PaymentOptions value={paymentMethod} onChange={setPaymentMethod} error={errors.paymentMethod} />
          {formError && <p className="text-sm text-spine">{formError}</p>}
          <button type="submit" className="btn-ink w-fit" disabled={submitting || !delivery.quote}>
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </div>
        <CartSummary totals={summary} note={delivery.quote ? delivery.quote.shippingMethod?.label : cart.shippingNote} />
      </form>
    </div>
  )
}
