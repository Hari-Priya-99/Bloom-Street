const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
  reviewId: { type: String, required: true, unique: true },
  productId: { type: String, required: true },
  authorName: { type: String, required: true },
  rating: { type: Number, required: true },
  body: { type: String, required: true },
  createdAt: { type: String, required: true },
})

module.exports = mongoose.model('reviews', reviewSchema)
