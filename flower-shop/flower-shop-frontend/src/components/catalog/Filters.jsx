import { occasions } from '../../data/categories.js'

const prices = [
  { id: 'any', label: 'Any price' },
  { id: 'under-1000', label: 'Under ₹1,000' },
  { id: '1000-1999', label: '₹1,000 – ₹1,999' },
  { id: '2000-up', label: '₹2,000 and above' },
]

function priceId(query) {
  if (!query.minPrice && query.maxPrice === '999') return 'under-1000'
  if (query.minPrice === '1000' && query.maxPrice === '1999') return '1000-1999'
  if (query.minPrice === '2000' && !query.maxPrice) return '2000-up'
  return 'any'
}

export function Filters({ query, categories, onChange }) {
  function onPrice(event) {
    const id = event.target.value
    if (id === 'under-1000') onChange({ minPrice: '', maxPrice: '999' })
    else if (id === '1000-1999') onChange({ minPrice: '1000', maxPrice: '1999' })
    else if (id === '2000-up') onChange({ minPrice: '2000', maxPrice: '' })
    else onChange({ minPrice: '', maxPrice: '' })
  }

  return (
    <form className="grid gap-4 border border-line bg-card p-4 sm:grid-cols-2 lg:grid-cols-1" onSubmit={(event) => event.preventDefault()}>
      <label>
        <span className="label">Search</span>
        <input className="field" value={query.q} onChange={(event) => onChange({ q: event.target.value })} placeholder="Bouquet, plant, or stem" />
      </label>
      <label>
        <span className="label">Category</span>
        <select className="field" value={query.category} onChange={(event) => onChange({ category: event.target.value })}>
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.categoryId} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Occasion</span>
        <select className="field" value={query.occasion || ''} onChange={(event) => onChange({ occasion: event.target.value })}>
          <option value="">Any occasion</option>
          {occasions.map((occasion) => (
            <option key={occasion.slug} value={occasion.slug}>
              {occasion.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Price</span>
        <select className="field" value={priceId(query)} onChange={onPrice}>
          {prices.map((price) => (
            <option key={price.id} value={price.id}>
              {price.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Rating</span>
        <select className="field" value={query.rating} onChange={(event) => onChange({ rating: event.target.value })}>
          <option value="">Any rating</option>
          <option value="4">4 stars and up</option>
          <option value="4.5">4.5 stars and up</option>
        </select>
      </label>
      <label className="sm:col-span-2 lg:col-span-1">
        <span className="label">Sort</span>
        <select className="field" value={query.sort} onChange={(event) => onChange({ sort: event.target.value })}>
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Rating</option>
          <option value="name">Name</option>
        </select>
      </label>
    </form>
  )
}
