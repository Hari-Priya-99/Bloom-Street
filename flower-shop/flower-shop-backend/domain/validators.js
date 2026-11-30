function normalizePhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

function isIndianMobile(value) {
  return /^[6-9]\d{9}$/.test(normalizePhone(value))
}

function isPincode(value) {
  return /^[1-9]\d{5}$/.test(String(value || '').trim())
}

function clean(value) {
  return String(value || '').trim()
}

module.exports = { normalizePhone, isEmail, isIndianMobile, isPincode, clean }
