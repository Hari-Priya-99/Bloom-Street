const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userModel = require('../models/userModel')
const productModel = require('../models/productModel')
const { presentProduct } = require('../domain/catalog')
const { clean, isEmail, isIndianMobile, normalizePhone } = require('../domain/validators')

function publicUser(user) {
  return {
    userId: String(user._id),
    name: user.fullName,
    email: user.email,
    phone: user.phone || '',
    userType: user.userType,
  }
}

function signToken(user) {
  return jwt.sign(
    { fullName: user.fullName, email: user.email, userType: user.userType },
    process.env.jwtSecretKey,
  )
}

exports.registerUser = async (req, res) => {
  try {
    const fullName = clean(req.body.name || req.body.fullName)
    const email = clean(req.body.email).toLowerCase()
    const password = String(req.body.password || '')
    const phone = normalizePhone(req.body.phone)
    if (!fullName || !isEmail(email) || !isIndianMobile(phone) || password.trim().length < 8) {
      return res.status(400).json({ message: 'Check the name, email, mobile, and password.' })
    }
    const existingUser = await userModel.findOne({ email })
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with that email already exists.',
        details: { fields: { email: 'Try signing in instead.' } },
      })
    }
    const hashedPassword = await bcrypt.hash(password, 12)
    const newUser = new userModel({ fullName, email, password: hashedPassword, phone, wishlist: [] })
    await newUser.save()
    return res.status(201).json({ message: 'registered', user: publicUser(newUser) })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.loginUser = async (req, res) => {
  try {
    const email = clean(req.body.email).toLowerCase()
    const password = String(req.body.password || '')
    const existingUser = await userModel.findOne({ email })
    if (!existingUser) {
      return res.status(404).json({ message: 'Email or password does not match.' })
    }
    const isPswdMatch = await bcrypt.compare(password, existingUser.password)
    if (!isPswdMatch) {
      return res.status(401).json({ message: 'Email or password does not match.' })
    }
    const token = signToken(existingUser)
    return res.status(200).json({
      message: 'login successfull',
      token,
      userType: existingUser.userType,
      user: publicUser(existingUser),
    })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong  in the server' })
  }
}

exports.getSingleUser = async (req, res) => {
  try {
    const userDetails = await userModel.findOne({ email: req.userMail }).select('-password')
    if (!userDetails) return res.status(404).json({ message: 'Sign in again to update your profile.' })
    return res.status(200).json(publicUser(userDetails))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.updateProfile = async (req, res) => {
  try {
    const fullName = clean(req.body.name || req.body.fullName)
    const phone = normalizePhone(req.body.phone)
    if (!fullName || !isIndianMobile(phone)) {
      return res.status(400).json({ message: 'Enter your name and a 10-digit mobile number.' })
    }
    const updatedUser = await userModel
      .findOneAndUpdate({ email: req.userMail }, { fullName, phone }, { new: true })
      .select('-password')
    if (!updatedUser) return res.status(404).json({ message: 'Sign in again to update your profile.' })
    return res.status(200).json(publicUser(updatedUser))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.changePassword = async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || '')
    const newPassword = String(req.body.newPassword || '')
    if (newPassword.trim().length < 8) {
      return res.status(400).json({ message: 'Use at least 8 characters.' })
    }
    const user = await userModel.findOne({ email: req.userMail })
    if (!user) return res.status(404).json({ message: 'Sign in again to update your profile.' })
    const matches = await bcrypt.compare(currentPassword, user.password)
    if (!matches) return res.status(401).json({ message: 'The current password does not match.' })
    user.password = await bcrypt.hash(newPassword, 12)
    await user.save()
    return res.status(200).json({ message: 'Password updated.' })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.getAllUsers = async (req, res) => {
  try {
    const allUsers = await userModel.find().select('-password')
    return res.status(200).json(allUsers.map(publicUser))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.userDelete = async (req, res) => {
  try {
    await userModel.findByIdAndDelete(req.params.id)
    return res.status(200).json({ message: 'successfully deleted' })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.readWishlist = async (req, res) => {
  try {
    const user = await userModel.findOne({ email: req.userMail })
    if (!user) return res.status(404).json({ message: 'Sign in to save a wishlist.' })
    const products = await productModel.find({ productId: { $in: user.wishlist } })
    const ordered = user.wishlist.map((id) => products.find((item) => item.productId === id)).filter(Boolean)
    return res.status(200).json(ordered.map(presentProduct))
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.addWishlist = async (req, res) => {
  try {
    const productId = req.body.productId
    const product = await productModel.findOne({ productId })
    if (!product) return res.status(404).json({ message: 'That arrangement is no longer listed.' })
    const user = await userModel.findOneAndUpdate(
      { email: req.userMail },
      { $addToSet: { wishlist: productId } },
      { new: true },
    )
    if (!user) return res.status(404).json({ message: 'Sign in to save a wishlist.' })
    return res.status(200).json({ message: 'saved' })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.removeWishlist = async (req, res) => {
  try {
    await userModel.updateOne({ email: req.userMail }, { $pull: { wishlist: req.params.productId } })
    return res.status(200).json({ message: 'removed' })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}
