import { notifyShop } from '../services/session.js'

let drawerOpen = false
let toasts = []

export function isDrawerOpen() {
  return drawerOpen
}

export function openDrawer() {
  drawerOpen = true
  notifyShop()
}

export function closeDrawer() {
  drawerOpen = false
  notifyShop()
}

export function readToasts() {
  return toasts
}

export function pushToast(message, tone = 'success') {
  toasts = [...toasts, { id: crypto.randomUUID(), message, tone }]
  notifyShop()
}

export function dismissToast(id) {
  toasts = toasts.filter((toast) => toast.id !== id)
  notifyShop()
}
