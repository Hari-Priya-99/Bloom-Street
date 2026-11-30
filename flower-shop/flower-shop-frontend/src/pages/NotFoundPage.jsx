import { Link } from 'react-router-dom'
import { useTitle } from '../hooks/useTitle.js'

export default function NotFoundPage() {
  useTitle('Page not found')
  return (
    <div className="shop-wrap py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-forest">404</p>
      <h1 className="mt-3 font-serif text-5xl">That page is not in the shop.</h1>
      <p className="mt-3 max-w-lg text-ink/75">The link may be old, or the arrangement may have left the bench. The shop itself is still open.</p>
      <Link to="/shop" className="btn-ink mt-6">
        Browse flowers
      </Link>
    </div>
  )
}
