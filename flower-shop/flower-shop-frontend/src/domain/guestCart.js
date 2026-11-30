const KEY = 'bloom.guest.cart'

export function readGuestCart() {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return {
      items: Array.isArray(parsed?.items) ? parsed.items : [],
      couponCode: parsed?.couponCode || null,
    }
  } catch {
    return { items: [], couponCode: null }
  }
}

export function writeGuestCart(cart) {
  localStorage.setItem(KEY, JSON.stringify({ items: cart.items || [], couponCode: cart.couponCode || null }))
}

export function clearGuestCart() {
  localStorage.removeItem(KEY)
}
