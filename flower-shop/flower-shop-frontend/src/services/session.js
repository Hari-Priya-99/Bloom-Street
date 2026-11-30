import { clearGuestCart, readGuestCart, writeGuestCart } from '../domain/guestCart.js'
import {
  addReview as addReviewApi,
  addToCart as addToCartApi,
  addWishlist as addWishlistApi,
  applyCoupon as applyCouponApi,
  cancelOrder as cancelOrderApi,
  changePassword as changePasswordApi,
  clearCart as clearCartApi,
  deleteAddress as deleteAddressApi,
  findGuestOrder as findGuestOrderApi,
  getCart,
  getOrder as getOrderApi,
  getSingleUser,
  listAddresses as listAddressesApi,
  listOrders as listOrdersApi,
  loginUser,
  placeOrder as placeOrderApi,
  priceCart,
  quoteOrder as quoteOrderApi,
  readWishlist as readWishlistApi,
  registerUser,
  removeCartItem as removeCartItemApi,
  removeCoupon as removeCouponApi,
  removeWishlist as removeWishlistApi,
  saveAddress as saveAddressApi,
  saveEnquiry as saveEnquiryApi,
  saveMessage as saveMessageApi,
  saveNewsletter as saveNewsletterApi,
  updateCartItem as updateCartItemApi,
  updateProfile as updateProfileApi,
} from './allapi.js'
import { apiMessage, apiOk, fail } from './apiResult.js'

export function notifyShop() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event('bloom-shop'))
}

export function isSignedIn() {
  return Boolean(localStorage.getItem('token'))
}

const emptyCart = () => ({
  items: [],
  coupon: null,
  subtotalPaise: 0,
  discountPaise: 0,
  goodsPaise: 0,
  gstPaise: 0,
  gstLabel: '',
  shippingPaise: 0,
  shippingNote: '',
  totalPaise: 0,
})

let user = null
let cart = emptyCart()
let wishlist = []

export function currentUser() {
  return user
}

export function readCart() {
  return cart
}

export function readWishlist() {
  return wishlist
}

function clearSession() {
  localStorage.removeItem('token')
  user = null
  wishlist = []
}

function throwIfNeeded(response) {
  if (apiOk(response)) return response.data
  const fields = response?.response?.data?.details?.fields
  throw fail(apiMessage(response), fields)
}

export async function refreshUser() {
  if (!isSignedIn()) {
    user = null
    notifyShop()
    return null
  }
  const response = await getSingleUser()
  if (response?.response?.status === 401) {
    clearSession()
    notifyShop()
    return null
  }
  if (apiOk(response)) user = response.data
  notifyShop()
  return user
}

export async function refreshWishlist() {
  if (!isSignedIn()) {
    wishlist = []
    notifyShop()
    return []
  }
  const response = await readWishlistApi()
  if (response?.response?.status === 401) {
    clearSession()
  } else if (apiOk(response)) {
    wishlist = response.data
  }
  notifyShop()
  return wishlist
}

async function priceGuest() {
  const guest = readGuestCart()
  if (!guest.items.length) return emptyCart()
  const response = await priceCart({ items: guest.items, couponCode: guest.couponCode })
  if (!apiOk(response)) return emptyCart()
  return response.data
}

export async function refreshCart() {
  if (isSignedIn()) {
    const response = await getCart()
    if (response?.response?.status === 401) {
      clearSession()
      cart = await priceGuest()
    } else if (apiOk(response)) {
      cart = response.data
    }
  } else {
    cart = await priceGuest()
  }
  notifyShop()
  return cart
}

async function mergeGuestCart() {
  const guest = readGuestCart()
  if (!guest.items.length && !guest.couponCode) return
  const pending = [...guest.items]
  for (const item of [...pending]) {
    const response = await addToCartApi({
      productId: item.productId,
      quantity: item.quantity,
      eventDate: item.eventDate,
      venue: item.venue,
      note: item.note,
    })
    if (!apiOk(response)) {
      writeGuestCart({ items: pending, couponCode: guest.couponCode })
      throw fail(apiMessage(response))
    }
    const index = pending.findIndex((line) => line.productId === item.productId)
    if (index >= 0) pending.splice(index, 1)
  }
  clearGuestCart()
  if (guest.couponCode) await applyCouponApi({ code: guest.couponCode })
}

export async function login(email, password) {
  const response = await loginUser({ email, password })
  const data = throwIfNeeded(response)
  localStorage.setItem('token', data.token)
  user = data.user
  try {
    await mergeGuestCart()
  } catch {
    // The account is signed in even if one guest line could not be merged.
  }
  await refreshCart()
  await refreshWishlist()
  return user
}

export async function registerAccount(input) {
  const response = await registerUser(input)
  return throwIfNeeded(response).user
}

export function logout() {
  clearSession()
  refreshCart()
}

export async function updateProfile(input) {
  const response = await updateProfileApi(input)
  user = throwIfNeeded(response)
  notifyShop()
  return user
}

export async function changePassword(input) {
  const response = await changePasswordApi(input)
  throwIfNeeded(response)
}

function rememberCart(next) {
  cart = next
  notifyShop()
  return cart
}

export async function addCartItem(productId, quantity = 1, extra = {}) {
  if (isSignedIn()) {
    const response = await addToCartApi({ productId, quantity, ...extra })
    return rememberCart(throwIfNeeded(response))
  }
  const guest = readGuestCart()
  const existing = guest.items.find((item) => item.productId === productId)
  const draftQuantity = (existing?.quantity || 0) + quantity
  const line = {
    productId,
    quantity: draftQuantity,
    eventDate: extra.eventDate || existing?.eventDate || '',
    venue: extra.venue || existing?.venue || '',
    note: extra.note || existing?.note || '',
  }
  const items = existing ? guest.items.map((item) => (item.productId === productId ? line : item)) : [...guest.items, line]
  const response = await priceCart({ items, couponCode: guest.couponCode })
  const priced = throwIfNeeded(response)
  const saved = priced.items.find((item) => item.productId === productId)
  if (!saved) throw fail('That arrangement is no longer listed.')
  if (saved.kind === 'flower' && saved.stock < 1) throw fail('That arrangement is out of stock.')
  if (saved.kind === 'flower' && line.quantity > saved.stock) throw fail(`Only ${saved.stock} in stock.`)
  const stored = {
    ...line,
    quantity: saved.kind === 'decoration' ? 1 : line.quantity,
  }
  writeGuestCart({
    items: items.map((item) => (item.productId === productId ? stored : item)),
    couponCode: guest.couponCode,
  })
  return refreshCart()
}

export async function updateCartItem(productId, quantity) {
  if (isSignedIn()) {
    const response = await updateCartItemApi({ productId, quantity })
    return rememberCart(throwIfNeeded(response))
  }
  const guest = readGuestCart()
  writeGuestCart({
    items: guest.items.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
    couponCode: guest.couponCode,
  })
  const priced = await refreshCart()
  const saved = priced.items.find((item) => item.productId === productId)
  if (saved && saved.kind === 'flower' && quantity > saved.stock) {
    writeGuestCart({
      items: guest.items,
      couponCode: guest.couponCode,
    })
    await refreshCart()
    throw fail(`Only ${saved.stock} in stock.`)
  }
  return priced
}

export async function removeCartItem(productId) {
  if (isSignedIn()) {
    const response = await removeCartItemApi(productId)
    return rememberCart(throwIfNeeded(response))
  }
  const guest = readGuestCart()
  writeGuestCart({
    items: guest.items.filter((item) => item.productId !== productId),
    couponCode: guest.couponCode,
  })
  return refreshCart()
}

export async function clearCart() {
  if (isSignedIn()) {
    const response = await clearCartApi()
    return rememberCart(throwIfNeeded(response))
  }
  clearGuestCart()
  return refreshCart()
}

export async function applyCoupon(code) {
  if (isSignedIn()) {
    const response = await applyCouponApi({ code })
    return rememberCart(throwIfNeeded(response))
  }
  const guest = readGuestCart()
  const response = await priceCart({ items: guest.items, couponCode: code })
  const priced = throwIfNeeded(response)
  if (!priced.coupon) throw fail('That coupon is not valid. Try BLOOM10.')
  writeGuestCart({ items: guest.items, couponCode: priced.coupon.code })
  return rememberCart(priced)
}

export async function removeCoupon() {
  if (isSignedIn()) {
    const response = await removeCouponApi()
    return rememberCart(throwIfNeeded(response))
  }
  const guest = readGuestCart()
  writeGuestCart({ items: guest.items, couponCode: null })
  return refreshCart()
}

export async function listAddresses() {
  if (!isSignedIn()) return []
  const response = await listAddressesApi()
  return throwIfNeeded(response)
}

export async function saveAddress(input, addressId) {
  const response = await saveAddressApi({ ...input, addressId })
  return throwIfNeeded(response)
}

export async function deleteAddress(addressId) {
  const response = await deleteAddressApi(addressId)
  return throwIfNeeded(response)
}

export async function listOrders() {
  if (!isSignedIn()) return []
  const response = await listOrdersApi()
  return throwIfNeeded(response)
}

export async function getOrder(orderId, phone) {
  const response = await getOrderApi(orderId, phone)
  return throwIfNeeded(response)
}

export async function findGuestOrder(orderId, phone) {
  const response = await findGuestOrderApi({ orderId, phone })
  return throwIfNeeded(response)
}

export async function cancelOrder(orderId, phone) {
  const response = await cancelOrderApi(orderId, { phone })
  return throwIfNeeded(response)
}

export async function quoteBasket({ pincode, shippingMethodId }) {
  const guest = readGuestCart()
  const source = isSignedIn() ? cart.items : guest.items
  const response = await quoteOrderApi({
    items: source.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      eventDate: item.eventDate || '',
      venue: item.venue || '',
      note: item.note || '',
    })),
    couponCode: isSignedIn() ? cart.coupon?.code : guest.couponCode,
    pincode,
    shippingMethodId,
  })
  if (!apiOk(response)) return { error: apiMessage(response), quote: null, methods: [] }
  return response.data
}

export async function placeOrder(input) {
  const guest = readGuestCart()
  const response = await placeOrderApi({
    ...input,
    items: isSignedIn() ? undefined : guest.items,
    couponCode: isSignedIn() ? undefined : guest.couponCode,
  })
  const order = throwIfNeeded(response)
  if (!isSignedIn()) clearGuestCart()
  await refreshCart()
  return order
}

export async function addWishlist(productId) {
  const response = await addWishlistApi({ productId })
  throwIfNeeded(response)
  return refreshWishlist()
}

export async function removeWishlist(productId) {
  const response = await removeWishlistApi(productId)
  throwIfNeeded(response)
  return refreshWishlist()
}

export async function addReview(productId, input) {
  const response = await addReviewApi({ productId, ...input })
  return throwIfNeeded(response)
}

export async function saveNewsletter(email) {
  const response = await saveNewsletterApi({ email })
  return throwIfNeeded(response)
}

export async function saveMessage(input) {
  const response = await saveMessageApi(input)
  return throwIfNeeded(response)
}

export async function saveEnquiry(input) {
  const response = await saveEnquiryApi(input)
  return throwIfNeeded(response)
}
