import { Outlet } from 'react-router-dom'
import Toast from 'react-bootstrap/Toast'
import { useLive } from '../../hooks/useLive.js'
import { dismissToast, readToasts } from '../../ui/screen.js'
import { Footer } from './Footer.jsx'
import { Header } from './Header.jsx'
import { MiniCart } from './MiniCart.jsx'

function Notices() {
  const toasts = useLive(readToasts)
  if (!toasts.length) return null
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          className={toast.tone === 'error' ? 'is-error' : ''}
          onClose={() => dismissToast(toast.id)}
          delay={3200}
          autohide
        >
          <Toast.Body>{toast.message}</Toast.Body>
        </Toast>
      ))}
    </div>
  )
}

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MiniCart />
      <Notices />
    </div>
  )
}
