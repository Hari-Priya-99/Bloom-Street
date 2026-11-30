require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const { products } = require('./data/products')
const { reviews } = require('./data/reviews')
const { demoUser, demoAddress, demoOrders } = require('./data/demo')
const userModel = require('./models/userModel')
const productModel = require('./models/productModel')
const reviewModel = require('./models/reviewModel')
const addressModel = require('./models/addressModel')
const orderModel = require('./models/orderModel')

async function seed() {
  await mongoose.connect(process.env.dbConnectString)
  const existing = await productModel.countDocuments()
  if (existing > 0) {
    console.log('Catalog already seeded. Nothing was inserted.')
    await mongoose.disconnect()
    return
  }
  await productModel.insertMany(products)
  await reviewModel.insertMany(reviews)
  const password = await bcrypt.hash(demoUser.password, 12)
  const adminPassword = await bcrypt.hash('bloom-admin', 12)
  const user = await userModel.create({
    fullName: demoUser.name,
    email: demoUser.email,
    password,
    phone: demoUser.phone,
    userType: 'user',
    wishlist: ['fl_07', 'fl_13'],
  })
  await userModel.create({
    fullName: 'Bloom Admin',
    email: 'admin@bloomstreet.test',
    password: adminPassword,
    phone: '9845000000',
    userType: 'admin',
    wishlist: [],
  })
  await addressModel.create({
    ...demoAddress,
    userEmail: user.email,
  })
  await orderModel.insertMany(
    demoOrders.map((order) => ({
      ...order,
      userId: String(user._id),
      userEmail: user.email,
    })),
  )
  console.log('Seeded Bloom Street catalog, demo customer, and admin.')
  await mongoose.disconnect()
}

seed().catch((error) => {
  console.log(error)
  process.exit(1)
})
