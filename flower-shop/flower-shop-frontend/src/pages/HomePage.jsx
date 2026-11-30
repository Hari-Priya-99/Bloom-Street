import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Carousel from 'react-bootstrap/Carousel'
import { shop } from '../content/shop.js'
import { Arrangement } from '../components/catalog/Arrangement.jsx'
import { ProductGrid } from '../components/catalog/ProductGrid.jsx'
import { validateNewsletter } from '../domain/validators.js'
import { useTitle } from '../hooks/useTitle.js'
import { getHomeProducts } from '../services/allapi.js'
import { apiOk } from '../services/apiResult.js'
import { saveNewsletter } from '../services/session.js'

const emptyHome = { categories: [], occasions: [], featured: [], bestsellers: [], decorations: [] }

export default function HomePage() {
  useTitle('')
  const [home, setHome] = useState(emptyHome)
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const hero = home.featured.find((product) => product.slug === shop.hero.featuredSlug)

  useEffect(() => {
    let cancel = false
    getHomeProducts().then((response) => {
      if (!cancel && apiOk(response)) setHome(response.data)
    })
    return () => {
      cancel = true
    }
  }, [])

  async function join(event) {
    event.preventDefault()
    const check = validateNewsletter(email)
    if (!check.ok) {
      setNote(check.errors.email)
      return
    }
    try {
      const saved = await saveNewsletter(email)
      setNote(saved.message)
      setEmail('')
    } catch (error) {
      setNote(error.message)
    }
  }

  return (
    <div>
      <section className="shop-wrap grid items-center gap-8 py-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">{shop.hero.kicker}</p>
          <h1 className="mt-3 max-w-xl font-serif text-5xl text-ink sm:text-6xl">{shop.hero.title}</h1>
          <p className="mt-4 max-w-xl text-lg text-ink/80">{shop.hero.lede}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-ink">
              Shop flowers
            </Link>
            <Link to="/decorations" className="btn-line">
              Function decoration
            </Link>
          </div>
        </div>
        {hero && (
          <Link to={hero.href} className="mx-auto w-full max-w-sm">
            <Arrangement product={hero} />
          </Link>
        )}
      </section>

      <section className="border-y border-line bg-card">
        <div className="shop-wrap flex gap-3 overflow-x-auto py-4">
          {home.categories.map((category) => (
            <Link key={category.categoryId} to={`/shop?category=${category.slug}`} className="shrink-0 border border-line px-4 py-2 text-sm text-ink hover:border-forest">
              <span className="block font-semibold">{category.name}</span>
              <span className="text-ink/60">{category.productCount} arrangements</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="shop-wrap py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl">On the bench</h2>
          <Link to="/shop" className="text-sm font-semibold text-forest">
            See the shop
          </Link>
        </div>
        <ProductGrid products={home.featured} />
      </section>

      <section className="bg-moss">
        <div className="shop-wrap py-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-serif text-3xl">Shop by occasion</h2>
            <Link to="/occasions" className="text-sm font-semibold text-forest">
              All occasions
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {home.occasions.map((occasion) => (
              <li key={occasion.slug}>
                <Link to={`/shop?occasion=${occasion.slug}`} className="block h-full border border-line bg-card p-4 text-ink hover:border-forest">
                  <p className="font-serif text-2xl">{occasion.name}</p>
                  <p className="mt-1 text-sm text-ink/70">{occasion.blurb}</p>
                  <p className="mt-3 text-sm font-semibold text-forest">{occasion.productCount} to send</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shop-wrap py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl">For a function</h2>
            <p className="mt-2 max-w-xl text-ink/75">Mandaps, entrances, birthdays, and pooja flowers. Each package has a starting price and a lead time.</p>
          </div>
          <Link to="/decorations" className="text-sm font-semibold text-forest">
            All packages
          </Link>
        </div>
        <ProductGrid products={home.decorations} />
      </section>

      <section className="bg-card">
        <div className="shop-wrap py-6">
          <Carousel className="shop-carousel" indicators={shop.quotes.length > 1} interval={7000} controls>
            {shop.quotes.map((quote) => (
              <Carousel.Item key={quote.by}>
                <figure className="px-6 py-10 text-center sm:px-16">
                  <blockquote className="font-serif text-2xl sm:text-3xl">“{quote.text}”</blockquote>
                  <figcaption className="mt-4 text-sm uppercase tracking-[0.16em] text-ink/70">{quote.by}</figcaption>
                </figure>
              </Carousel.Item>
            ))}
          </Carousel>
        </div>
      </section>

      <section className="shop-wrap py-12">
        <h2 className="mb-6 font-serif text-3xl">Often asked for</h2>
        <ProductGrid products={home.bestsellers} />
      </section>

      <section className="bg-forest text-paper">
        <form onSubmit={join} className="shop-wrap grid gap-4 py-10 md:grid-cols-[1.4fr_1fr] md:items-end" noValidate>
          <div>
            <h2 className="font-serif text-3xl">Notes from the bench</h2>
            <p className="mt-2 max-w-lg text-paper/80">Seasonal stems and function dates, occasionally.</p>
          </div>
          <div>
            <label className="label text-paper" htmlFor="newsletter-email">
              Email
            </label>
            <div className="flex gap-2">
              <input id="newsletter-email" className="field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              <button type="submit" className="btn-line border-paper text-paper hover:bg-paper hover:text-ink">
                Join
              </button>
            </div>
            {note && <p className="mt-2 text-sm">{note}</p>}
          </div>
        </form>
      </section>
    </div>
  )
}
