import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CartLine } from '../components/cart/CartLine.jsx'
import { CartSummary } from '../components/cart/CartSummary.jsx'
import { CouponForm } from '../components/cart/CouponForm.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { useLive } from '../hooks/useLive.js'
import { useTitle } from '../hooks/useTitle.js'
import { applyCoupon, clearCart, readCart, removeCartItem, removeCoupon, updateCartItem } from '../services/session.js'

export default function CartPage() {
  useTitle('Basket')
  const cart = useLive(readCart)
  const [busyId, setBusyId] = useState('')
  const [message, setMessage] = useState('')

  async function change(item, quantity) {
    setBusyId(item.productId)
    setMessage('')
    try {
      await updateCartItem(item.productId, quantity)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <div className="shop-wrap py-10">
      <h1 className="font-serif text-4xl">Basket</h1>
      {message && <p className="mt-4 text-spine">{message}</p>}
      {!cart.items.length ? (
        <div className="mt-8">
          <EmptyState
            title="Your basket is empty"
            body="The bench still has bouquets, and the function list is open."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/shop" className="btn-ink">
                  Shop flowers
                </Link>
                <Link to="/decorations" className="btn-line">
                  See decorations
                </Link>
              </div>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <div>
            {cart.items.map((item) => (
              <CartLine
                key={item.productId}
                item={item}
                busy={busyId === item.productId}
                onQuantity={(quantity) => change(item, quantity)}
                onRemove={() => {
                  removeCartItem(item.productId).catch((err) => setMessage(err.message))
                }}
              />
            ))}
            <button
              type="button"
              className="btn-quiet mt-4"
              onClick={() => {
                clearCart().catch((err) => setMessage(err.message))
              }}
            >
              Clear basket
            </button>
          </div>
          <div className="grid gap-4">
            <CouponForm coupon={cart.coupon} onApply={applyCoupon} onRemove={removeCoupon} />
            <CartSummary totals={cart}>
              <Link to="/checkout" className="btn-ink w-full">
                Checkout
              </Link>
            </CartSummary>
          </div>
        </div>
      )}
    </div>
  )
}
