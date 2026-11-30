import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Dropdown from 'react-bootstrap/Dropdown'
import { shop } from '../../content/shop.js'
import { useLive } from '../../hooks/useLive.js'
import { currentUser, logout, readCart, readWishlist, refreshCart, refreshUser, refreshWishlist } from '../../services/session.js'
import { openDrawer } from '../../ui/screen.js'
import { SearchSuggest } from './SearchSuggest.jsx'

export function Header() {
  const location = useLocation()
  const user = useLive(currentUser)
  const cart = useLive(readCart)
  const saved = useLive(readWishlist)
  const navigate = useNavigate()
  const basketCount = cart.items.reduce((sum, item) => sum + item.quantity, 0)
  const savedCount = saved.length

  useEffect(() => {
    refreshUser()
    refreshCart()
    refreshWishlist()
  }, [location.pathname])

  function signOut() {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="bg-forest text-paper">
        <p className="shop-wrap py-2 text-center text-sm">{shop.announcement}</p>
      </div>
      <div className="shop-wrap py-3">
        <div className="flex items-center gap-4">
          <Link to="/" className="font-serif text-2xl text-ink sm:text-3xl">
            {shop.name}
          </Link>
          <div className="hidden min-w-0 flex-1 md:block">
            <SearchSuggest id="shop-search" />
          </div>
          <div className="ml-auto flex items-center gap-3 md:ml-0">
            <Link to={user ? '/account?tab=wishlist' : '/login'} state={user ? undefined : { from: '/account?tab=wishlist' }} className="relative text-ink" aria-label="Wishlist">
              <i className="bi bi-heart text-lg" aria-hidden="true" />
              {user && savedCount > 0 && <span className="absolute -right-2 -top-2 bg-amber px-1 text-[10px] font-bold text-paper">{savedCount}</span>}
            </Link>
            {user ? (
              <Dropdown align="end">
                <Dropdown.Toggle className="nav-account">{user.name.split(' ')[0]}</Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} to="/account">
                    Account
                  </Dropdown.Item>
                  <Dropdown.Item as={Link} to="/account?tab=orders">
                    Orders
                  </Dropdown.Item>
                  <Dropdown.Item as={Link} to="/account?tab=wishlist">
                    Wishlist
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item as="button" type="button" onClick={signOut}>
                    Sign out
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <Link to="/login" className="text-sm font-semibold text-ink">
                Sign in
              </Link>
            )}
            <button type="button" className="relative text-ink" onClick={openDrawer} aria-label={`Open basket, ${basketCount} items`}>
              <i className="bi bi-bag text-lg" aria-hidden="true" />
              {basketCount > 0 && <span className="absolute -right-2 -top-2 bg-forest px-1 text-[10px] font-bold text-paper">{basketCount}</span>}
            </button>
          </div>
        </div>
        <div className="mt-3 md:hidden">
          <SearchSuggest id="shop-search-mobile" />
        </div>
        <nav className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold" aria-label="Shop">
          <Link to="/shop" className="text-ink">
            Shop
          </Link>
          <Link to="/shop?category=bouquets" className="text-ink">
            Bouquets
          </Link>
          <Link to="/occasions" className="text-ink">
            Occasions
          </Link>
          <Link to="/decorations" className="text-ink">
            Decorations
          </Link>
          <Link to="/about" className="text-ink">
            About
          </Link>
          <Link to="/contact" className="text-ink">
            Visit
          </Link>
        </nav>
      </div>
    </header>
  )
}
