const { coupons } = require('../data/demo')
const { isPincode } = require('./validators')

const FREE_SHIPPING_AT = 49900
const STANDARD_SHIPPING = 4900
const EXPRESS_SHIPPING = 9900
const REMOTE_SHIPPING = 14900

function findCoupon(code) {
  const normalized = String(code || '').trim().toUpperCase()
  return coupons.find((coupon) => coupon.code === normalized) || null
}

function priceLines(items, coupon) {
  const subtotalPaise = items.reduce((sum, item) => sum + item.pricePaise * item.quantity, 0)
  const discountPaise = coupon ? Math.round((subtotalPaise * coupon.percent) / 100) : 0
  return {
    subtotalPaise,
    discountPaise,
    goodsPaise: subtotalPaise - discountPaise,
  }
}

function portions(items) {
  return items.reduce(
    (totals, item) => {
      totals[item.kind === 'decoration' ? 'decor' : 'flower'] += item.lineTotalPaise
      return totals
    },
    { flower: 0, decor: 0 },
  )
}

function gstFor(items, discountPaise) {
  const raw = portions(items)
  const subtotal = raw.flower + raw.decor
  if (!subtotal) return { gstPaise: 0, gstLabel: 'GST' }
  const flowerDiscount = Math.round((discountPaise * raw.flower) / subtotal)
  const decorDiscount = discountPaise - flowerDiscount
  const flower = Math.max(0, raw.flower - flowerDiscount)
  const decor = Math.max(0, raw.decor - decorDiscount)
  const flowerGst = Math.round(flower * 0.05)
  const decorGst = Math.round(decor * 0.18)
  const bits = []
  if (flower) bits.push('5% on flowers')
  if (decor) bits.push('18% on decoration')
  return { gstPaise: flowerGst + decorGst, gstLabel: bits.join(' · ') || 'GST' }
}

function hasFlowers(items) {
  return items.some((item) => item.kind === 'flower')
}

function resolveMethods(pincode, goodsPaise, items) {
  if (!hasFlowers(items)) {
    return {
      methods: [{ methodId: 'event', label: 'Event booking', eta: 'We confirm by phone', pricePaise: 0 }],
    }
  }
  const code = String(pincode || '').trim()
  if (!isPincode(code)) return { error: 'Enter a 6-digit PIN code.' }
  if (code === '999999') return { error: 'We do not deliver flowers to this PIN code yet.' }
  if (/^(79|18|19)/.test(code)) {
    return {
      methods: [{ methodId: 'remote', label: 'Remote delivery', eta: '7–12 days', pricePaise: REMOTE_SHIPPING }],
    }
  }
  return {
    methods: [
      {
        methodId: 'standard',
        label: 'Standard delivery',
        eta: '2–4 days',
        pricePaise: goodsPaise >= FREE_SHIPPING_AT ? 0 : STANDARD_SHIPPING,
      },
      { methodId: 'express', label: 'Express delivery', eta: '1–2 days', pricePaise: EXPRESS_SHIPPING },
    ],
  }
}

function estimateShipping(items, goodsPaise) {
  if (!hasFlowers(items)) return { shippingPaise: 0, shippingNote: 'Event booking. No courier charge.' }
  const free = goodsPaise >= FREE_SHIPPING_AT
  return {
    shippingPaise: free ? 0 : STANDARD_SHIPPING,
    shippingNote: free
      ? 'Estimated standard delivery is free. Checkout confirms it from your PIN code.'
      : 'Estimated standard delivery. Checkout confirms the rate from your PIN code.',
  }
}

function quoteOrder(cart, { pincode, shippingMethodId }) {
  const resolved = resolveMethods(pincode, cart.goodsPaise, cart.items)
  if (resolved.error) return { error: resolved.error, quote: null, methods: [] }
  const method = resolved.methods.find((item) => item.methodId === shippingMethodId) || resolved.methods[0]
  return {
    error: null,
    methods: resolved.methods,
    quote: {
      ...cart,
      shippingPaise: method.pricePaise,
      shippingMethod: method,
      shippingNote: method.label,
      totalPaise: cart.goodsPaise + method.pricePaise + cart.gstPaise,
    },
  }
}

module.exports = {
  findCoupon,
  priceLines,
  gstFor,
  estimateShipping,
  quoteOrder,
}
