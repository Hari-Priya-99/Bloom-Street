const mongoose = require('mongoose')

const addressSchema = new mongoose.Schema({
  addressId: { type: String, required: true, unique: true },
  userEmail: { type: String, required: true },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  line1: { type: String, required: true },
  line2: { type: String, default: '' },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
})

module.exports = mongoose.model('addresses', addressSchema)
