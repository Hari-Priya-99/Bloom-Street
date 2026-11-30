import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTitle } from '../hooks/useTitle.js'
import { getHomeProducts } from '../services/allapi.js'
import { apiOk } from '../services/apiResult.js'

export default function OccasionsPage() {
  useTitle('Occasions')
  const [occasions, setOccasions] = useState([])

  useEffect(() => {
    let cancel = false
    getHomeProducts().then((response) => {
      if (!cancel && apiOk(response)) setOccasions(response.data.occasions)
    })
    return () => {
      cancel = true
    }
  }, [])

  return (
    <div className="shop-wrap py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-forest">Send for</p>
      <h1 className="mt-2 font-serif text-4xl">Occasions</h1>
      <p className="mt-2 max-w-2xl text-ink/75">Pick the reason. The shop opens with flowers that fit it. Function work lives on its own page.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {occasions.map((occasion) => (
          <li key={occasion.slug}>
            <Link to={`/shop?occasion=${occasion.slug}`} className="flex h-full flex-col border border-line bg-card p-5 text-ink hover:border-forest">
              <h2 className="font-serif text-3xl">{occasion.name}</h2>
              <p className="mt-2 flex-1 text-ink/75">{occasion.blurb}</p>
              <p className="mt-4 text-sm font-semibold text-forest">{occasion.productCount} arrangements</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
