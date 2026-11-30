const jwt = require('jsonwebtoken')

const jwtMiddleware = (req, res, next) => {
  try {
    const header = req.headers.authorization || ''
    const token = header.split(' ')[1]
    const decoded = jwt.verify(token, process.env.jwtSecretKey)
    if (decoded?.email) {
      req.userMail = decoded.email
      return next()
    }
    return res.status(401).json({ message: 'invalid token,please login' })
  } catch (error) {
    console.log(error)
    return res.status(401).json({ message: 'invalid token,please login' })
  }
}

module.exports = jwtMiddleware
