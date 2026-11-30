const productModel = require('../models/productModel')
const { presentProduct } = require('./catalog')
const { findCoupon, priceLines, gstFor, estimateShipping } = require('./pricing')

async function presentLines(rawItems, couponCode) {
  const ids = rawItems.map((line) => line.productId)
  const found = await productModel.find({ productId: { $in: ids } })
  const byId = new Map(found.map((item) => [item.productId, item]))
  const items = rawItems
    .map((line) => {
      const product = byId.get(line.productId)
      if (!product) return null
      const presented = presentProduct(product)
      const quantity = line.quantity
      return {
        lineId: line.productId,
        productId: presented.productId,
        slug: presented.slug,
        name: presented.name,
        kind: presented.kind,
        categoryName: presented.categoryName,
        pricePaise: presented.pricePaise,
        quantity,
        stock: presented.kind === 'decoration' ? 1 : presented.stock,
        art: presented.art,
        href: presented.href,
        eventDate: line.eventDate || '',
        venue: line.venue || '',
        note: line.note || '',
        lineTotalPaise: presented.pricePaise * quantity,
      }
    })
    .filter(Boolean)
  const coupon = findCoupon(couponCode)
  const priced = priceLines(items, coupon)
  const gst = gstFor(items, priced.discountPaise)
  const shipping = estimateShipping(items, priced.goodsPaise)
  return {
    items,
    coupon,
    ...priced,
    ...gst,
    ...shipping,
    totalPaise: priced.goodsPaise + shipping.shippingPaise + gst.gstPaise,
  }
}

module.exports = { presentLines }
