const express = require('express')
const router = new express.Router()
const jwtMiddleware = require('./middlewares/jwtMiddleware')
const jwtAdminMiddleware = require('./middlewares/jwtAdminMiddleware')
const {
  registerUser,
  loginUser,
  getSingleUser,
  updateProfile,
  changePassword,
  getAllUsers,
  userDelete,
  readWishlist,
  addWishlist,
  removeWishlist,
} = require('./controllers/userController')
const {
  getAllProducts,
  getHomeProducts,
  getSingleProduct,
  getRelatedProducts,
  addReview,
  addProduct,
  deleteProduct,
} = require('./controllers/productController')
const {
  getCart,
  priceCart,
  quoteOrder,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
} = require('./controllers/cartController')
const {
  listAddresses,
  saveAddress,
  deleteAddress,
  listOrders,
  getOrder,
  findGuestOrder,
  cancelOrder,
  placeOrder,
} = require('./controllers/orderController')
const { saveMessage, saveEnquiry, saveNewsletter } = require('./controllers/shopController')

router.post('/register', registerUser)
router.post('/login', loginUser)

router.get('/getAllProducts', getAllProducts)
router.get('/getHomeProducts', getHomeProducts)
router.get('/getRelatedProducts/:slug', getRelatedProducts)
router.post('/priceCart', priceCart)
router.post('/quoteOrder', quoteOrder)
router.post('/placeOrder', placeOrder)
router.post('/findGuestOrder', findGuestOrder)
router.post('/saveMessage', saveMessage)
router.post('/saveEnquiry', saveEnquiry)
router.post('/saveNewsletter', saveNewsletter)
router.get('/:orderId/getOrder', getOrder)
router.patch('/:orderId/cancelOrder', cancelOrder)

router.get('/getSingleUser', jwtMiddleware, getSingleUser)
router.patch('/updateProfile', jwtMiddleware, updateProfile)
router.patch('/changePassword', jwtMiddleware, changePassword)
router.get('/getCart', jwtMiddleware, getCart)
router.post('/addToCart', jwtMiddleware, addToCart)
router.patch('/updateCartItem', jwtMiddleware, updateCartItem)
router.delete('/clearCart', jwtMiddleware, clearCart)
router.post('/applyCoupon', jwtMiddleware, applyCoupon)
router.delete('/removeCoupon', jwtMiddleware, removeCoupon)
router.get('/listAddresses', jwtMiddleware, listAddresses)
router.post('/saveAddress', jwtMiddleware, saveAddress)
router.get('/readWishlist', jwtMiddleware, readWishlist)
router.post('/addWishlist', jwtMiddleware, addWishlist)
router.post('/addReview', jwtMiddleware, addReview)
router.get('/listOrders', jwtMiddleware, listOrders)
router.delete('/:productId/removeCartItem', jwtMiddleware, removeCartItem)
router.delete('/:id/deleteAddress', jwtMiddleware, deleteAddress)
router.delete('/:productId/removeWishlist', jwtMiddleware, removeWishlist)

router.get('/getAllUsers', jwtAdminMiddleware, getAllUsers)
router.post('/addProduct', jwtAdminMiddleware, addProduct)
router.delete('/:id/userDelete', jwtAdminMiddleware, userDelete)
router.delete('/:id/deleteProduct', jwtAdminMiddleware, deleteProduct)

router.get('/:slug/getSingleProduct', getSingleProduct)

module.exports = router
