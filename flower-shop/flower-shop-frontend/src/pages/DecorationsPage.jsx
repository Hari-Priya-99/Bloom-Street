import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductGrid } from '../components/catalog/ProductGrid.jsx'
import { decorationCategories } from '../data/categories.js'
import { useTitle } from '../hooks/useTitle.js'
import { getAllProducts } from '../services/allapi.js'
import { apiOk } from '../services/apiResult.js'

export default function DecorationsPage() {
  useTitle('Decorations')
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || ''
  const [products, setProducts] = useState([])
  const heading = decorationCategories.find((item) => item.slug === category)?.name || 'Function decoration'

  useEffect(() => {
    let cancel = false
    getAllProducts({ kind: 'decoration', category, pageSize: 12 }).then((response) => {
      if (!cancel && apiOk(response)) setProducts(response.data.data)
    })
    return () => {
      cancel = true
    }
  }, [category])

  return (
    <div className="shop-wrap py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-forest">For the function</p>
      <h1 className="mt-2 font-serif text-4xl">{heading}</h1>
      <p className="mt-2 max-w-2xl text-ink/75">
        Starting prices for weddings, engagements, birthdays, housewarmings, and office events. Add a date and a venue area, then check out. We confirm by phone. Nothing is charged here.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className={category ? 'btn-line' : 'btn-ink'} onClick={() => setParams({})}>
          All
        </button>
        {decorationCategories.map((item) => (
          <button key={item.slug} type="button" className={category === item.slug ? 'btn-ink' : 'btn-line'} onClick={() => setParams({ category: item.slug })}>
            {item.name}
          </button>
        ))}
      </div>
      <div className="mt-8">
        <ProductGrid products={products} />
      </div>
      <p className="mt-8 text-sm">
        Need stems delivered instead? <Link to="/shop" className="font-semibold text-forest">Shop bouquets</Link>
      </p>
    </div>
  )
}
