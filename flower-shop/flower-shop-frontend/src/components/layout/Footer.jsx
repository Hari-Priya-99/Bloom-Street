import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { shop } from '../../content/shop.js'
import { categories as localCategories } from '../../data/categories.js'
import { getHomeProducts } from '../../services/allapi.js'
import { apiOk } from '../../services/apiResult.js'

export function Footer() {
  const [categories, setCategories] = useState(localCategories)

  useEffect(() => {
    let cancel = false
    getHomeProducts().then((response) => {
      if (!cancel && apiOk(response)) setCategories(response.data.categories)
    })
    return () => {
      cancel = true
    }
  }, [])
  return (
    <footer className="mt-16 bg-ink text-paper">
      <div className="shop-wrap grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-2xl">{shop.name}</p>
          <p className="mt-2 text-sm text-paper/80">{shop.tagline}</p>
          <p className="mt-4 text-sm text-paper/80">
            {shop.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Shop</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link to="/shop" className="text-paper/90">
                All flowers
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.categoryId}>
                <Link to={`/shop?category=${category.slug}`} className="text-paper/90">
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/decorations" className="text-paper/90">
                Function decoration
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Help</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link to="/contact" className="text-paper/90">
                Contact and order lookup
              </Link>
            </li>
            <li>
              <Link to="/account?tab=orders" className="text-paper/90">
                Your orders
              </Link>
            </li>
            <li>
              <Link to="/cart" className="text-paper/90">
                Basket
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-paper/90">
                Questions
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Hours</h2>
          <ul className="mt-3 grid gap-2 text-sm text-paper/80">
            {shop.hours.map((row) => (
              <li key={row.days}>
                <span className="block">{row.days}</span>
                <span>{row.hours}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-paper/80">{shop.phoneDisplay}</p>
          <p className="text-sm text-paper/80">{shop.email}</p>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-paper/60">Demo shop. No payment is collected.</p>
    </footer>
  )
}
