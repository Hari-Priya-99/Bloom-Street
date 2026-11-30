const productModel = require('../models/productModel')
const reviewModel = require('../models/reviewModel')
const userModel = require('../models/userModel')
const { listProducts, presentProduct, productCounts, occasionCounts, relatedProducts } = require('../domain/catalog')
const { clean } = require('../domain/validators')

async function allProducts() {
  return productModel.find()
}

exports.getAllProducts = async (req, res) => {
  try {
    const products = await allProducts()
    return res.status(200).json(listProducts(products, req.query))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.getHomeProducts = async (req, res) => {
  try {
    const products = await allProducts()
    const flowers = products.filter((item) => item.kind === 'flower' && item.featured).map(presentProduct)
    const bestsellers = products
      .filter((item) => item.kind === 'flower' && item.bestseller)
      .map(presentProduct)
      .slice(0, 4)
    const decorations = products
      .filter((item) => item.kind === 'decoration' && item.featured)
      .map(presentProduct)
      .slice(0, 3)
    return res.status(200).json({
      categories: productCounts(products),
      occasions: occasionCounts(products),
      featured: flowers,
      bestsellers,
      decorations,
    })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.getSingleProduct = async (req, res) => {
  try {
    const product = await productModel.findOne({ slug: req.params.slug })
    if (!product) return res.status(404).json({ message: 'That arrangement is not in the shop.' })
    const reviews = await reviewModel.find({ productId: product.productId }).sort({ createdAt: -1 })
    return res.status(200).json({
      product: presentProduct(product),
      reviews: reviews.map((review) => {
        const plain = review.toObject()
        delete plain._id
        delete plain.__v
        return plain
      }),
    })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.getRelatedProducts = async (req, res) => {
  try {
    const products = await allProducts()
    const product = products.find((item) => item.slug === req.params.slug)
    if (!product) return res.status(404).json({ message: 'That arrangement is not in the shop.' })
    return res.status(200).json(relatedProducts(products, product))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.addReview = async (req, res) => {
  try {
    const rating = Number(req.body.rating)
    const body = clean(req.body.body)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || body.length < 10) {
      return res.status(400).json({ message: 'Choose a rating and write at least 10 characters.' })
    }
    const product = await productModel.findOne({ productId: req.body.productId })
    if (!product) return res.status(404).json({ message: 'That arrangement is no longer listed.' })
    const user = await userModel.findOne({ email: req.userMail })
    if (!user) return res.status(401).json({ message: 'Sign in to write a review.' })
    await reviewModel.create({
      reviewId: `rv_${crypto.randomUUID().slice(0, 8)}`,
      productId: product.productId,
      authorName: user.fullName,
      rating,
      body,
      createdAt: new Date().toISOString(),
    })
    const reviews = await reviewModel.find({ productId: product.productId }).sort({ createdAt: -1 })
    return res.status(201).json(
      reviews.map((review) => {
        const plain = review.toObject()
        delete plain._id
        delete plain.__v
        return plain
      }),
    )
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.addProduct = async (req, res) => {
  try {
    const created = await productModel.create(req.body)
    return res.status(201).json({ message: 'successfully saved', product: presentProduct(created) })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.deleteProduct = async (req, res) => {
  try {
    await productModel.findByIdAndDelete(req.params.id)
    return res.status(200).json({ message: 'successfully deleted' })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}
