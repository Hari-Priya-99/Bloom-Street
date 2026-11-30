export function normalizePhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}

export function formatPhone(value) {
  const digits = normalizePhone(value)
  if (digits.length !== 10) return String(value || '')
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

export function isIndianMobile(value) {
  return /^[6-9]\d{9}$/.test(normalizePhone(value))
}

export function isPincode(value) {
  return /^[1-9]\d{5}$/.test(String(value || '').trim())
}

export function clean(value) {
  return String(value || '').trim()
}

export function validateAddress(input) {
  const errors = {}
  if (!clean(input.fullName)) errors.fullName = 'Enter the recipient name.'
  if (!isIndianMobile(input.phone)) errors.phone = 'Enter a 10-digit mobile number.'
  if (!clean(input.line1)) errors.line1 = 'Enter the street address.'
  if (!clean(input.city)) errors.city = 'Enter the city.'
  if (!clean(input.state)) errors.state = 'Choose a state.'
  if (!isPincode(input.pincode)) errors.pincode = 'Enter a 6-digit PIN code.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateContactDetails(input) {
  const errors = {}
  if (!clean(input.fullName)) errors.fullName = 'Enter your name.'
  if (!isEmail(input.email)) errors.email = 'Enter a valid email.'
  if (!isIndianMobile(input.phone)) errors.phone = 'Enter a 10-digit mobile number.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateCheckout(input) {
  const contact = validateContactDetails(input)
  const errors = { ...contact.errors }
  if (input.addressMode === 'saved') {
    if (!input.addressId) errors.addressId = 'Choose a saved address.'
  } else {
    Object.assign(errors, validateAddress(input.address).errors)
  }
  if (!input.shippingMethodId) errors.shippingMethodId = 'Choose a delivery method.'
  if (!['upi', 'card', 'cod'].includes(input.paymentMethod)) {
    errors.paymentMethod = 'Choose a payment method.'
  }
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateLogin(input) {
  const errors = {}
  if (!isEmail(input.email)) errors.email = 'Enter a valid email.'
  if (!clean(input.password)) errors.password = 'Enter your password.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateRegister(input) {
  const errors = { ...validateContactDetails(input).errors }
  if (clean(input.password).length < 8) errors.password = 'Use at least 8 characters.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateProfile(input) {
  const errors = {}
  if (!clean(input.name)) errors.name = 'Enter your name.'
  if (!isIndianMobile(input.phone)) errors.phone = 'Enter a 10-digit mobile number.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validatePasswordChange(input) {
  const errors = {}
  if (!clean(input.currentPassword)) errors.currentPassword = 'Enter your current password.'
  if (clean(input.newPassword).length < 8) errors.newPassword = 'Use at least 8 characters.'
  if (input.newPassword !== input.confirmPassword) errors.confirmPassword = 'The new passwords do not match.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateReview(input) {
  const errors = {}
  const rating = Number(input.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Choose a rating from 1 to 5.'
  if (clean(input.body).length < 10) errors.body = 'Write at least 10 characters.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateMessage(input) {
  const errors = {}
  if (!clean(input.name)) errors.name = 'Enter your name.'
  if (!isEmail(input.email)) errors.email = 'Enter a valid email.'
  if (input.phone && !isIndianMobile(input.phone)) errors.phone = 'Enter a 10-digit mobile number.'
  if (clean(input.message).length < 10) errors.message = 'Write at least 10 characters.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateNewsletter(email) {
  if (!isEmail(email)) return { ok: false, errors: { email: 'Enter a valid email.' } }
  return { ok: true, errors: {} }
}

export function validateEventBooking(input) {
  const errors = {}
  if (!clean(input.venue)) errors.venue = 'Enter the venue area.'
  if (!input.eventDate) errors.eventDate = 'Choose the event date.'
  else {
    const min = new Date()
    min.setHours(0, 0, 0, 0)
    min.setDate(min.getDate() + Number(input.leadDays || 0))
    const chosen = new Date(`${input.eventDate}T00:00:00`)
    if (Number.isNaN(chosen.getTime()) || chosen < min) {
      errors.eventDate = `Choose a date at least ${input.leadDays} days ahead.`
    }
  }
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateEnquiry(input) {
  const errors = { ...validateContactDetails(input).errors }
  if (!input.eventDate) errors.eventDate = 'Choose a preferred date.'
  if (clean(input.message).length < 10) errors.message = 'Write at least 10 characters.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function validateTrack(input) {
  const errors = {}
  if (!clean(input.orderId)) errors.orderId = 'Enter the order id.'
  if (!isIndianMobile(input.phone)) errors.phone = 'Enter the mobile number used at checkout.'
  return { ok: Object.keys(errors).length === 0, errors }
}
