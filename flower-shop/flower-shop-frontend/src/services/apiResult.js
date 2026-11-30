export function apiOk(response) {
  const status = response?.status
  return typeof status === 'number' && status >= 200 && status < 300
}

export function apiMessage(response) {
  return response?.response?.data?.message || response?.data?.message || 'The shop could not complete that.'
}

export function fail(message, fields) {
  const error = new Error(message)
  if (fields) error.details = { fields }
  return error
}
