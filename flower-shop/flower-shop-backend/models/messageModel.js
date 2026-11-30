const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  message: String,
  at: String,
})

module.exports = mongoose.model('messages', messageSchema)
