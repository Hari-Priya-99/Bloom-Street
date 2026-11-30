const mongoose = require('mongoose')

const enquirySchema = new mongoose.Schema({
  fullName: String,
  email: String,
  phone: String,
  eventDate: String,
  message: String,
  package: String,
  at: String,
})

module.exports = mongoose.model('enquiries', enquirySchema)
