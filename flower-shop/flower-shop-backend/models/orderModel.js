const mongoose = require('mongoose')

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  userId: { type: String, default: null },
  userEmail: { type: String, default: '' },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  fullName: { type: String, required: true },
  items: { type: Array, default: [] },
  shippingAddress: { type: Object, required: true },
  shippingMethod: { type: Object, required: true },
  paymentMethod: { type: String, required: true },
  couponCode: { type: String, default: null },
  subtotalPaise: Number,
  discountPaise: Number,
  goodsPaise: Number,
  shippingPaise: Number,
  gstPaise: Number,
  gstLabel: String,
  totalPaise: Number,
  status: { type: String, default: 'placed' },
  timeline: { type: Array, default: [] },
  createdAt: { type: String, required: true },
})

module.exports = mongoose.model('orders', orderSchema)
