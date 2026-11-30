import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Filters } from '../components/catalog/Filters.jsx'
import { ProductGrid } from '../components/catalog/ProductGrid.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { categories, occasionName } from '../data/categories.js'
import { catalogQueryFromParams, toCatalogParams } from '../domain/query.js'
import { useTitle } from '../hooks/useTitle.js'
import { getAllProducts } from '../services/allapi.js'
import { apiOk } from '../services/apiResult.js'

const emptyResult = { data: [], page: 1, pageSize: 8, total: 0 }

export default function ShopPage() {
  useTitle('Shop')
  const [params, setParams] = useSearchParams()
  const query = catalogQueryFromParams(params)
  const [result, setResult] = useState(emptyResult)
  const [loaded, setLoaded] = useState(false)
  const [note, setNote] = useState('')
  const page = result.page
  const pages = Math.max(1, Math.ceil(result.total / result.pageSize))
  const category = categories.find((item) => item.slug === query.category)
  const heading = category?.name || (query.occasion ? occasionName(query.occasion) : 'All flowers')
  const queryKey = params.toString()
  const [seenQuery, setSeenQuery] = useState(queryKey)

  if (queryKey !== seenQuery) {
    setSeenQuery(queryKey)
    setNote('')
    setLoaded(false)
  }

  useEffect(() => {
    let cancel = false
    getAllProducts({ ...catalogQueryFromParams(params), kind: 'flower' }).then((response) => {
      if (cancel) return
      if (apiOk(response)) setResult(response.data)
      else setNote('The shop list is not available right now.')
      setLoaded(true)
    })
    return () => {
      cancel = true
    }
  }, [queryKey, params])

  function update(partial, resetPage = true) {
    const next = { ...query, ...partial }
    if (resetPage) next.page = '1'
    setParams(toCatalogParams(next), { replace: true })
  }

  return (
    <div className="shop-wrap py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-forest">The shop</p>
      <h1 className="mt-2 font-serif text-4xl">{heading}</h1>
      <p className="mt-2 text-ink/70">
        {result.total} arrangement{result.total === 1 ? '' : 's'}
        {category ? ` · ${category.blurb}` : ''}
      </p>
      {note && <p className="mt-2 text-sm text-spine">{note}</p>}
      <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_1fr]">
        <Filters query={query} categories={categories} onChange={update} />
        <div>
          {!loaded ? (
            <p className="text-ink/70">Loading the shop…</p>
          ) : result.data.length === 0 ? (
            <EmptyState
              title="Nothing matches"
              body="Try another occasion, or clear the search."
              action={
                <button type="button" className="btn-line" onClick={() => setParams({})}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <ProductGrid products={result.data} />
              {pages > 1 && (
                <nav className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Pages">
                  {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
                    <button
                      key={number}
                      type="button"
                      className={number === page ? 'btn-ink' : 'btn-line'}
                      aria-current={number === page ? 'page' : undefined}
                      onClick={() => update({ page: String(number) }, false)}
                    >
                      {number}
                    </button>
                  ))}
                </nav>
              )}
            </>
          )}
          <p className="mt-6 text-sm">
            <Link to="/decorations" className="text-forest">
              Looking for a function? See decoration packages
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
