const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  productId: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  kind: { type: String, required: true },
  category: { type: String, required: true },
  occasions: { type: [String], default: [] },
  pricePaise: { type: Number, required: true },
  compareAtPaise: { type: Number, default: null },
  blurb: { type: String, default: '' },
  description: { type: String, default: '' },
  includes: { type: [String], default: [] },
  stock: { type: Number, default: 0 },
  addedOn: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  bestseller: { type: Boolean, default: false },
  art: {
    bg: String,
    accent: String,
    motif: String,
  },
  leadDays: { type: Number, default: 0 },
})

module.exports = mongoose.model('products', productSchema)
