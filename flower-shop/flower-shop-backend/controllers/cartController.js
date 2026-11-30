const cartModel = require('../models/cartModel')
const productModel = require('../models/productModel')
const { presentLines } = require('../domain/basket')
const { findCoupon, quoteOrder } = require('../domain/pricing')

async function loadCart(email) {
  let cart = await cartModel.findOne({ userEmail: email })
  if (!cart) cart = await cartModel.create({ userEmail: email, items: [], couponCode: null })
  return cart
}

exports.getCart = async (req, res) => {
  try {
    const cart = await loadCart(req.userMail)
    return res.status(200).json(await presentLines(cart.items, cart.couponCode))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.priceCart = async (req, res) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : []
    return res.status(200).json(await presentLines(items, req.body.couponCode))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.quoteOrder = async (req, res) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : []
    const priced = await presentLines(items, req.body.couponCode)
    const quote = quoteOrder(priced, {
      pincode: req.body.pincode,
      shippingMethodId: req.body.shippingMethodId,
    })
    return res.status(200).json(quote)
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.addToCart = async (req, res) => {
  try {
    const product = await productModel.findOne({ productId: req.body.productId })
    if (!product) return res.status(404).json({ message: 'That arrangement is no longer listed.' })
    if (product.kind === 'flower' && product.stock < 1) {
      return res.status(400).json({ message: 'That arrangement is out of stock.' })
    }
    const cart = await loadCart(req.userMail)
    const items = cart.items.map((line) => ({ ...line.toObject() }))
    const existing = items.find((item) => item.productId === product.productId)
    const addQty = Number(req.body.quantity) || 1
    const nextQuantity = product.kind === 'decoration' ? 1 : (existing?.quantity || 0) + addQty
    if (product.kind === 'flower' && nextQuantity > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} in stock.` })
    }
    const line = {
      productId: product.productId,
      quantity: nextQuantity,
      eventDate: req.body.eventDate || existing?.eventDate || '',
      venue: req.body.venue || existing?.venue || '',
      note: req.body.note || existing?.note || '',
    }
    if (existing) Object.assign(existing, line)
    else items.push(line)
    cart.items = items
    await cart.save()
    return res.status(200).json(await presentLines(cart.items, cart.couponCode))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.updateCartItem = async (req, res) => {
  try {
    const product = await productModel.findOne({ productId: req.body.productId })
    if (!product) return res.status(404).json({ message: 'That arrangement is no longer listed.' })
    const nextQuantity = Math.max(1, Number(req.body.quantity) || 1)
    if (product.kind === 'flower' && nextQuantity > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} in stock.` })
    }
    if (product.kind === 'decoration' && nextQuantity > 1) {
      return res.status(400).json({ message: 'A decoration package is booked once.' })
    }
    const cart = await loadCart(req.userMail)
    cart.items = cart.items.map((item) =>
      item.productId === product.productId ? { ...item.toObject(), quantity: nextQuantity } : item.toObject(),
    )
    await cart.save()
    return res.status(200).json(await presentLines(cart.items, cart.couponCode))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.removeCartItem = async (req, res) => {
  try {
    const cart = await loadCart(req.userMail)
    cart.items = cart.items.filter((item) => item.productId !== req.params.productId)
    await cart.save()
    return res.status(200).json(await presentLines(cart.items, cart.couponCode))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.clearCart = async (req, res) => {
  try {
    const cart = await loadCart(req.userMail)
    cart.items = []
    cart.couponCode = null
    await cart.save()
    return res.status(200).json(await presentLines([], null))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.applyCoupon = async (req, res) => {
  try {
    const coupon = findCoupon(req.body.code)
    if (!coupon) return res.status(400).json({ message: 'That coupon is not valid. Try BLOOM10.' })
    const cart = await loadCart(req.userMail)
    cart.couponCode = coupon.code
    await cart.save()
    return res.status(200).json(await presentLines(cart.items, cart.couponCode))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.removeCoupon = async (req, res) => {
  try {
    const cart = await loadCart(req.userMail)
    cart.couponCode = null
    await cart.save()
    return res.status(200).json(await presentLines(cart.items, cart.couponCode))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}
