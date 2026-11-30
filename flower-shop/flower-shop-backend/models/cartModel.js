const mongoose = require('mongoose')

const lineSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    quantity: { type: Number, required: true },
    eventDate: { type: String, default: '' },
    venue: { type: String, default: '' },
    note: { type: String, default: '' },
  },
  { _id: false },
)

const cartSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, unique: true },
  items: { type: [lineSchema], default: [] },
  couponCode: { type: String, default: null },
})

module.exports = mongoose.model('carts', cartSchema)
