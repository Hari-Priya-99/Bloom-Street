const jwt = require('jsonwebtoken')

const jwtAdminMiddleware = (req, res, next) => {
  try {
    const header = req.headers.authorization || ''
    const token = header.split(' ')[1]
    const decoded = jwt.verify(token, process.env.jwtSecretKey)
    if (!decoded?.email) {
      return res.status(401).json({ message: 'invalid token,please login' })
    }
    if (decoded.userType !== 'admin') {
      return res.status(403).json({ message: 'invalid usertype,only admin can do operation' })
    }
    req.userMail = decoded.email
    return next()
  } catch (error) {
    console.log(error)
    return res.status(401).json({ message: 'invalid token,please login' })
  }
}

module.exports = jwtAdminMiddleware
