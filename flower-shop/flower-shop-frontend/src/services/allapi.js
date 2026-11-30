import axiosConfig from './axiosConfig.js'
import { baseURL } from './baseURL.js'

const authHeaders = () => {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const queryString = (query) => {
  const params = new URLSearchParams()
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== '') params.set(key, String(value))
  })
  const text = params.toString()
  return text ? `?${text}` : ''
}

export const registerUser = (body) => axiosConfig('post', `${baseURL}/register`, body)
export const loginUser = (body) => axiosConfig('post', `${baseURL}/login`, body)
export const getSingleUser = () => axiosConfig('get', `${baseURL}/getSingleUser`, '', authHeaders())
export const updateProfile = (body) => axiosConfig('patch', `${baseURL}/updateProfile`, body, authHeaders())
export const changePassword = (body) => axiosConfig('patch', `${baseURL}/changePassword`, body, authHeaders())

export const getAllProducts = (query) => axiosConfig('get', `${baseURL}/getAllProducts${queryString(query)}`, '')
export const getHomeProducts = () => axiosConfig('get', `${baseURL}/getHomeProducts`, '')
export const getSingleProduct = (slug) => axiosConfig('get', `${baseURL}/${encodeURIComponent(slug)}/getSingleProduct`, '')
export const getRelatedProducts = (slug) => axiosConfig('get', `${baseURL}/getRelatedProducts/${encodeURIComponent(slug)}`, '')
export const addReview = (body) => axiosConfig('post', `${baseURL}/addReview`, body, authHeaders())

export const getCart = () => axiosConfig('get', `${baseURL}/getCart`, '', authHeaders())
export const priceCart = (body) => axiosConfig('post', `${baseURL}/priceCart`, body)
export const quoteOrder = (body) => axiosConfig('post', `${baseURL}/quoteOrder`, body)
export const addToCart = (body) => axiosConfig('post', `${baseURL}/addToCart`, body, authHeaders())
export const updateCartItem = (body) => axiosConfig('patch', `${baseURL}/updateCartItem`, body, authHeaders())
export const removeCartItem = (productId) => axiosConfig('delete', `${baseURL}/${encodeURIComponent(productId)}/removeCartItem`, '', authHeaders())
export const clearCart = () => axiosConfig('delete', `${baseURL}/clearCart`, '', authHeaders())
export const applyCoupon = (body) => axiosConfig('post', `${baseURL}/applyCoupon`, body, authHeaders())
export const removeCoupon = () => axiosConfig('delete', `${baseURL}/removeCoupon`, '', authHeaders())

export const listAddresses = () => axiosConfig('get', `${baseURL}/listAddresses`, '', authHeaders())
export const saveAddress = (body) => axiosConfig('post', `${baseURL}/saveAddress`, body, authHeaders())
export const deleteAddress = (addressId) => axiosConfig('delete', `${baseURL}/${encodeURIComponent(addressId)}/deleteAddress`, '', authHeaders())

export const readWishlist = () => axiosConfig('get', `${baseURL}/readWishlist`, '', authHeaders())
export const addWishlist = (body) => axiosConfig('post', `${baseURL}/addWishlist`, body, authHeaders())
export const removeWishlist = (productId) => axiosConfig('delete', `${baseURL}/${encodeURIComponent(productId)}/removeWishlist`, '', authHeaders())

export const listOrders = () => axiosConfig('get', `${baseURL}/listOrders`, '', authHeaders())
export const getOrder = (orderId, phone) =>
  axiosConfig('get', `${baseURL}/${encodeURIComponent(orderId)}/getOrder${queryString({ phone })}`, '', authHeaders())
export const findGuestOrder = (body) => axiosConfig('post', `${baseURL}/findGuestOrder`, body)
export const cancelOrder = (orderId, body) => axiosConfig('patch', `${baseURL}/${encodeURIComponent(orderId)}/cancelOrder`, body, authHeaders())
export const placeOrder = (body) => axiosConfig('post', `${baseURL}/placeOrder`, body, authHeaders())

export const saveMessage = (body) => axiosConfig('post', `${baseURL}/saveMessage`, body)
export const saveEnquiry = (body) => axiosConfig('post', `${baseURL}/saveEnquiry`, body)
export const saveNewsletter = (body) => axiosConfig('post', `${baseURL}/saveNewsletter`, body)
