import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Modal from 'react-bootstrap/Modal'
import { statusLabel } from '../components/account/OrderTable.jsx'
import { StatusTimeline } from '../components/account/StatusTimeline.jsx'
import { Arrangement } from '../components/catalog/Arrangement.jsx'
import { Field } from '../components/common/Field.jsx'
import { formatDate, formatINR } from '../domain/money.js'
import { formatPhone, validateTrack } from '../domain/validators.js'
import { useTitle } from '../hooks/useTitle.js'
import { cancelOrder, findGuestOrder, getOrder } from '../services/session.js'

const paymentLabels = { upi: 'UPI', card: 'Card', cod: 'Cash on delivery' }

export default function OrderDetailPage() {
  const { orderId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const phoneQuery = params.get('phone') || ''
  const [order, setOrder] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [lookup, setLookup] = useState({ orderId: orderId || '', phone: phoneQuery })
  const [lookupErrors, setLookupErrors] = useState({})
  const [version, setVersion] = useState(0)
  const requestKey = `${orderId}|${phoneQuery}|${version}`
  const [seenKey, setSeenKey] = useState(requestKey)
  useTitle(order ? `Order ${order.orderId}` : 'Order')

  if (requestKey !== seenKey) {
    setSeenKey(requestKey)
    setStatus('loading')
    setOrder(null)
  }

  useEffect(() => {
    let cancel = false
    getOrder(orderId, phoneQuery)
      .then((found) => {
        if (cancel) return
        setOrder(found)
        setStatus('ready')
      })
      .catch((err) => {
        if (cancel) return
        setOrder(null)
        setError(err.message)
        setStatus('missing')
      })
    return () => {
      cancel = true
    }
  }, [orderId, phoneQuery, version])

  async function confirmCancel() {
    setBusy(true)
    setActionError('')
    try {
      await cancelOrder(order.orderId, phoneQuery)
      setConfirm(false)
      setVersion((value) => value + 1)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function track(event) {
    event.preventDefault()
    const check = validateTrack(lookup)
    setLookupErrors(check.errors)
    if (!check.ok) return
    setBusy(true)
    try {
      const found = await findGuestOrder(lookup.orderId.trim(), lookup.phone)
      navigate(`/orders/${found.orderId}?phone=${encodeURIComponent(lookup.phone)}`)
    } catch (err) {
      setLookupErrors({ form: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="shop-wrap py-10">
      {status === 'loading' ? (
        <p className="text-ink/70">Loading the order…</p>
      ) : order ? (
        <>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-forest">Order {order.orderId}</p>
          <h1 className="mt-2 font-serif text-4xl">{statusLabel(order.status)}</h1>
          <p className="mt-2 text-ink/70">Placed {formatDate(order.createdAt)}</p>
          <div className="mt-8">
            <StatusTimeline order={order} />
          </div>
          {order.status === 'placed' && (
            <button type="button" className="btn-line mt-6" onClick={() => setConfirm(true)}>
              Cancel order
            </button>
          )}
          {actionError && <p className="mt-3 text-sm text-spine">{actionError}</p>}
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_18rem]">
            <ul>
              {order.items.map((item) => (
                <li key={item.productId} className="flex gap-4 border-b border-line py-4">
                  <Link to={item.kind === 'decoration' ? `/decorations/${item.slug}` : `/shop/${item.slug}`} className="w-16 shrink-0">
                    <Arrangement product={item} />
                  </Link>
                  <div>
                    <Link to={item.kind === 'decoration' ? `/decorations/${item.slug}` : `/shop/${item.slug}`} className="font-semibold text-ink">
                      {item.name}
                    </Link>
                    <p className="text-sm text-ink/70">
                      {item.kind === 'decoration' ? 'Function decoration' : 'Flowers'} · Qty {item.quantity}
                    </p>
                    {item.eventDate && (
                      <p className="text-sm text-ink/70">
                        {item.eventDate}
                        {item.venue ? ` · ${item.venue}` : ''}
                      </p>
                    )}
                    <p className="mt-1">{formatINR(item.lineTotalPaise)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="border border-line bg-card p-4 text-sm">
              <h2 className="font-serif text-2xl">Delivery</h2>
              <p className="mt-3 font-semibold">{order.shippingAddress.fullName}</p>
              <p>
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              </p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}
              </p>
              <p>{formatPhone(order.shippingAddress.phone)}</p>
              <p className="mt-3">{order.shippingMethod.label}</p>
              <p className="text-ink/70">{order.shippingMethod.eta}</p>
              <p className="mt-3">Payment: {paymentLabels[order.paymentMethod] || order.paymentMethod}</p>
              <p className="mt-3 text-ink/70">{order.gstLabel}</p>
              <p className="mt-3 text-lg font-semibold">Total {formatINR(order.totalPaise)}</p>
              {order.couponCode && <p className="text-ink/70">Coupon {order.couponCode}</p>}
            </aside>
          </div>
          <Link to="/shop" className="btn-ink mt-8">
            Continue shopping
          </Link>
        </>
      ) : (
        <div className="max-w-lg">
          <h1 className="font-serif text-4xl">Find an order</h1>
          <p className="mt-2 text-ink/75">{error} If you checked out as a guest, look it up with the mobile number from the order.</p>
          <form onSubmit={track} className="mt-6 grid gap-4" noValidate>
            <Field label="Order id" error={lookupErrors.orderId}>
              <input className="field" value={lookup.orderId} onChange={(event) => setLookup({ ...lookup, orderId: event.target.value })} />
            </Field>
            <Field label="Mobile" error={lookupErrors.phone}>
              <input className="field" value={lookup.phone} onChange={(event) => setLookup({ ...lookup, phone: event.target.value })} inputMode="numeric" />
            </Field>
            {lookupErrors.form && <p className="text-sm text-spine">{lookupErrors.form}</p>}
            <button type="submit" className="btn-ink w-fit" disabled={busy}>
              Look up order
            </button>
          </form>
        </div>
      )}
      <Modal show={confirm} onHide={() => setConfirm(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Cancel this order?</Modal.Title>
        </Modal.Header>
        <Modal.Body>We can cancel while the order is still placed. Packed deliveries and confirmed functions stay as they are.</Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn-line" onClick={() => setConfirm(false)}>
            Keep it
          </button>
          <button type="button" className="btn-ink" disabled={busy} onClick={confirmCancel}>
            {busy ? 'Cancelling…' : 'Cancel order'}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
