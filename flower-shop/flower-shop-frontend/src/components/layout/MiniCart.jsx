import { useState } from 'react'
import { Link } from 'react-router-dom'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { formatINR } from '../../domain/money.js'
import { useLive } from '../../hooks/useLive.js'
import { readCart, removeCartItem, updateCartItem } from '../../services/session.js'
import { closeDrawer, isDrawerOpen } from '../../ui/screen.js'
import { Arrangement } from '../catalog/Arrangement.jsx'

export function MiniCart() {
  const cart = useLive(readCart)
  const drawerOpen = useLive(isDrawerOpen)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0)

  async function change(item, quantity) {
    setBusyId(item.productId)
    setError('')
    try {
      await updateCartItem(item.productId, quantity)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <Offcanvas show={drawerOpen} onHide={closeDrawer} placement="end" className="cart-drawer">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>Your basket ({count})</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        {error && <p className="mb-3 text-sm text-spine">{error}</p>}
        {!cart.items.length && <p>Your basket is empty.</p>}
        <ul>
          {cart.items.map((item) => (
            <li key={item.productId} className="flex gap-3 border-b border-line py-3">
              <Link to={item.href} onClick={closeDrawer} className="w-14 shrink-0">
                <Arrangement product={item} />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={item.href} onClick={closeDrawer} className="font-semibold text-ink">
                  {item.name}
                </Link>
                <p className="text-sm">{formatINR(item.lineTotalPaise)}</p>
                <div className="mt-2 flex items-center gap-2">
                  {item.kind === 'flower' && (
                    <>
                      <button type="button" className="border border-line px-2" disabled={busyId === item.productId || item.quantity <= 1} onClick={() => change(item, item.quantity - 1)} aria-label={`Decrease ${item.name}`}>
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" className="border border-line px-2" disabled={busyId === item.productId || item.quantity >= item.stock} onClick={() => change(item, item.quantity + 1)} aria-label={`Increase ${item.name}`}>
                        +
                      </button>
                    </>
                  )}
                  <button type="button" className="btn-quiet" disabled={busyId === item.productId} onClick={() => {
                    removeCartItem(item.productId).catch((err) => setError(err.message))
                  }}>
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {cart.items.length > 0 && (
          <div className="mt-4">
            <p className="flex justify-between font-semibold">
              <span>Subtotal</span>
              <span>{formatINR(cart.subtotalPaise)}</span>
            </p>
            <div className="mt-4 grid gap-2">
              <Link to="/cart" className="btn-line" onClick={closeDrawer}>
                View basket
              </Link>
              <Link to="/checkout" className="btn-ink" onClick={closeDrawer}>
                Checkout
              </Link>
            </div>
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  )
}
