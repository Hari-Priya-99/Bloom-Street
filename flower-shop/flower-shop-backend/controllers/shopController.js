const messageModel = require('../models/messageModel')
const enquiryModel = require('../models/enquiryModel')
const newsletterModel = require('../models/newsletterModel')
const { clean, isEmail, isIndianMobile } = require('../domain/validators')

exports.saveMessage = async (req, res) => {
  try {
    const name = clean(req.body.name)
    const email = clean(req.body.email)
    const message = clean(req.body.message)
    const phone = clean(req.body.phone)
    if (!name || !isEmail(email) || message.length < 10 || (phone && !isIndianMobile(phone))) {
      return res.status(400).json({ message: 'Check the message fields.' })
    }
    await messageModel.create({ name, email, phone, message, at: new Date().toISOString() })
    return res.status(201).json({ message: 'Message kept for the shop. Nothing is charged.' })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.saveEnquiry = async (req, res) => {
  try {
    const fullName = clean(req.body.fullName)
    const email = clean(req.body.email)
    const phone = clean(req.body.phone)
    const message = clean(req.body.message)
    if (!fullName || !isEmail(email) || !isIndianMobile(phone) || !req.body.eventDate || message.length < 10) {
      return res.status(400).json({ message: 'Check the enquiry fields.' })
    }
    await enquiryModel.create({
      fullName,
      email,
      phone,
      eventDate: req.body.eventDate,
      message,
      package: req.body.package || '',
      at: new Date().toISOString(),
    })
    return res.status(201).json({ message: 'Enquiry saved. Call the shop if the function is soon.' })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}

exports.saveNewsletter = async (req, res) => {
  try {
    const email = clean(req.body.email).toLowerCase()
    if (!isEmail(email)) return res.status(400).json({ message: 'Enter a valid email.' })
    await newsletterModel.updateOne({ email }, { email }, { upsert: true })
    return res.status(200).json({ message: 'You are on the list. We will write when the bench has something new.' })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'something went wrong in server' })
  }
}
