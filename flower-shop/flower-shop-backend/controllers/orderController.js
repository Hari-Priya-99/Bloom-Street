const jwt = require('jsonwebtoken')
const orderModel = require('../models/orderModel')
const cartModel = require('../models/cartModel')
const productModel = require('../models/productModel')
const addressModel = require('../models/addressModel')
const userModel = require('../models/userModel')
const { presentLines } = require('../domain/basket')
const { quoteOrder } = require('../domain/pricing')
const { clean, normalizePhone, isEmail, isIndianMobile, isPincode } = require('../domain/validators')

function publicOrder(order) {
  const plain = order.toObject ? order.toObject() : { ...order }
  delete plain._id
  delete plain.__v
  return plain
}

async function callerEmail(req) {
  try {
    const header = req.headers.authorization || ''
    const token = header.split(' ')[1]
    if (!token) return ''
    const decoded = jwt.verify(token, process.env.jwtSecretKey)
    return decoded?.email || ''
  } catch {
    return ''
  }
}

function canSee(order, email, phone) {
  if (email && order.userEmail && order.userEmail === email) return true
  if (phone && normalizePhone(phone) === order.phone) return true
  return false
}

function exactOrderId(value) {
  const safe = clean(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`^${safe}$`, 'i')
}

exports.listAddresses = async (req, res) => {
  try {
    const addresses = await addressModel.find({ userEmail: req.userMail })
    return res.status(200).json(addresses.map(publicOrder))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.saveAddress = async (req, res) => {
  try {
    const draft = {
      fullName: clean(req.body.fullName),
      phone: normalizePhone(req.body.phone),
      line1: clean(req.body.line1),
      line2: clean(req.body.line2),
      city: clean(req.body.city),
      state: clean(req.body.state),
      pincode: clean(req.body.pincode),
    }
    if (!draft.fullName || !isIndianMobile(draft.phone) || !draft.line1 || !draft.city || !draft.state || !isPincode(draft.pincode)) {
      return res.status(400).json({ message: 'Check the address fields.' })
    }
    if (req.body.addressId) {
      const current = await addressModel.findOne({ addressId: req.body.addressId, userEmail: req.userMail })
      if (!current) return res.status(404).json({ message: 'That address is not on this account.' })
      Object.assign(current, draft)
      await current.save()
    } else {
      const count = await addressModel.countDocuments({ userEmail: req.userMail })
      await addressModel.create({
        addressId: `addr_${crypto.randomUUID().slice(0, 8)}`,
        userEmail: req.userMail,
        ...draft,
        isDefault: count === 0,
      })
    }
    const addresses = await addressModel.find({ userEmail: req.userMail })
    return res.status(200).json(addresses.map(publicOrder))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.deleteAddress = async (req, res) => {
  try {
    await addressModel.deleteOne({ addressId: req.params.id, userEmail: req.userMail })
    const addresses = await addressModel.find({ userEmail: req.userMail })
    return res.status(200).json(addresses.map(publicOrder))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.listOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({ userEmail: req.userMail }).sort({ createdAt: -1 })
    return res.status(200).json(orders.map(publicOrder))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.getOrder = async (req, res) => {
  try {
    const email = await callerEmail(req)
    const found = await orderModel.findOne({ orderId: exactOrderId(req.params.orderId) })
    if (!found || !canSee(found, email, req.query.phone)) {
      return res.status(404).json({ message: 'We could not find that order.' })
    }
    return res.status(200).json(publicOrder(found))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.findGuestOrder = async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone)
    if (!clean(req.body.orderId) || !isIndianMobile(phone)) {
      return res.status(400).json({ message: 'Enter the order id and the mobile number used at checkout.' })
    }
    const found = await orderModel.findOne({
      orderId: exactOrderId(req.body.orderId),
      phone,
    })
    if (!found) return res.status(404).json({ message: 'No order matches that id and mobile number.' })
    return res.status(200).json(publicOrder(found))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.cancelOrder = async (req, res) => {
  try {
    const email = await callerEmail(req)
    const found = await orderModel.findOne({ orderId: req.params.orderId })
    if (!found || !canSee(found, email, req.body.phone)) {
      return res.status(404).json({ message: 'We could not find that order.' })
    }
    if (found.status !== 'placed') {
      return res.status(400).json({ message: 'This order can no longer be cancelled.' })
    }
    found.status = 'cancelled'
    found.timeline.push({ status: 'cancelled', label: 'Cancelled', at: new Date().toISOString() })
    await found.save()
    return res.status(200).json(publicOrder(found))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

async function takeStock(items) {
  const taken = []
  for (const item of items) {
    if (item.kind !== 'flower') continue
    const updated = await productModel.findOneAndUpdate(
      { productId: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
    )
    if (!updated) {
      for (const prev of taken) {
        await productModel.updateOne({ productId: prev.productId }, { $inc: { stock: prev.quantity } })
      }
      return item
    }
    taken.push(item)
  }
  return null
}

exports.placeOrder = async (req, res) => {
  try {
    const email = await callerEmail(req)
    const user = email ? await userModel.findOne({ email }) : null
    let rawItems = []
    let couponCode = null
    if (user) {
      const cart = await cartModel.findOne({ userEmail: email })
      rawItems = cart?.items || []
      couponCode = cart?.couponCode || null
    } else {
      rawItems = Array.isArray(req.body.items) ? req.body.items : []
      couponCode = req.body.couponCode || null
    }
    const pricedCart = await presentLines(rawItems, couponCode)
    if (!pricedCart.items.length) return res.status(400).json({ message: 'Your basket is empty.' })
    for (const item of pricedCart.items) {
      if (item.kind === 'flower' && item.quantity > item.stock) {
        return res.status(400).json({ message: `${item.name} does not have enough stock.` })
      }
    }
    const fullName = clean(req.body.fullName)
    const contactEmail = clean(req.body.email).toLowerCase()
    const phone = normalizePhone(req.body.phone)
    const address = req.body.address || {}
    if (!fullName || !isEmail(contactEmail) || !isIndianMobile(phone)) {
      return res.status(400).json({ message: 'Check the contact fields.' })
    }
    if (!clean(address.fullName) || !clean(address.line1) || !clean(address.city) || !clean(address.state) || !isPincode(address.pincode)) {
      return res.status(400).json({ message: 'Check the address fields.' })
    }
    const priced = quoteOrder(pricedCart, {
      pincode: address.pincode || req.body.pincode,
      shippingMethodId: req.body.shippingMethodId,
    })
    if (priced.error || !priced.quote) {
      return res.status(400).json({ message: priced.error || 'Check the delivery PIN code.' })
    }
    const blocked = await takeStock(pricedCart.items)
    if (blocked) return res.status(400).json({ message: `${blocked.name} does not have enough stock.` })
    const count = await orderModel.countDocuments()
    const quote = priced.quote
    const order = await orderModel.create({
      orderId: `BS-${10430 + count}`,
      userId: user ? String(user._id) : null,
      userEmail: user ? user.email : '',
      email: contactEmail,
      phone,
      fullName,
      items: pricedCart.items.map((item) => ({
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        kind: item.kind,
        pricePaise: item.pricePaise,
        quantity: item.quantity,
        lineTotalPaise: item.lineTotalPaise,
        art: item.art,
        eventDate: item.eventDate,
        venue: item.venue,
        note: item.note,
      })),
      shippingAddress: {
        fullName: clean(address.fullName),
        phone: normalizePhone(address.phone),
        line1: clean(address.line1),
        line2: clean(address.line2),
        city: clean(address.city),
        state: clean(address.state),
        pincode: clean(address.pincode),
      },
      shippingMethod: quote.shippingMethod,
      paymentMethod: req.body.paymentMethod,
      couponCode: pricedCart.coupon?.code || null,
      subtotalPaise: quote.subtotalPaise,
      discountPaise: quote.discountPaise,
      goodsPaise: quote.goodsPaise,
      shippingPaise: quote.shippingPaise,
      gstPaise: quote.gstPaise,
      gstLabel: quote.gstLabel,
      totalPaise: quote.totalPaise,
      status: 'placed',
      timeline: [{ status: 'placed', label: 'Order placed', at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    })
    if (user) {
      await cartModel.updateOne({ userEmail: email }, { items: [], couponCode: null })
      if (req.body.saveAddress) {
        const existing = await addressModel.countDocuments({ userEmail: email })
        await addressModel.create({
          addressId: `addr_${crypto.randomUUID().slice(0, 8)}`,
          userEmail: email,
          ...order.shippingAddress,
          isDefault: existing === 0,
        })
      }
    }
    return res.status(201).json(publicOrder(order))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}
