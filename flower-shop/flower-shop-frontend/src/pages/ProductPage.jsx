import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ProductGrid } from '../components/catalog/ProductGrid.jsx'
import { Arrangement } from '../components/catalog/Arrangement.jsx'
import { Rating } from '../components/catalog/Rating.jsx'
import { ReviewForm, ReviewList } from '../components/catalog/ReviewList.jsx'
import { Price } from '../components/common/Price.jsx'
import { useLive } from '../hooks/useLive.js'
import { useTitle } from '../hooks/useTitle.js'
import { getRelatedProducts, getSingleProduct } from '../services/allapi.js'
import { apiOk } from '../services/apiResult.js'
import { addCartItem, addReview, addWishlist, currentUser, readWishlist, removeWishlist } from '../services/session.js'
import { openDrawer, pushToast } from '../ui/screen.js'

export default function ProductPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const user = useLive(currentUser)
  const savedItems = useLive(readWishlist)
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [status, setStatus] = useState('loading')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [requestSlug, setRequestSlug] = useState(slug)
  useTitle(product?.name || 'Arrangement')

  if (slug !== requestSlug) {
    setRequestSlug(slug)
    setStatus('loading')
    setProduct(null)
    setQuantity(1)
  }

  useEffect(() => {
    let cancel = false
    Promise.all([getSingleProduct(slug), getRelatedProducts(slug)]).then(([one, more]) => {
      if (cancel) return
      if (!apiOk(one) || one.data.product?.kind !== 'flower') {
        setStatus('missing')
        return
      }
      setProduct(one.data.product)
      setReviews(one.data.reviews || [])
      setRelated(apiOk(more) ? more.data : [])
      setStatus('ready')
    })
    return () => {
      cancel = true
    }
  }, [slug])

  if (status === 'loading') {
    return (
      <div className="shop-wrap py-16">
        <p className="text-ink/70">Loading the arrangement…</p>
      </div>
    )
  }

  if (status !== 'ready' || !product) {
    return (
      <div className="shop-wrap py-16">
        <h1 className="font-serif text-4xl">That arrangement is not in the shop.</h1>
        <Link to="/shop" className="btn-ink mt-6">
          Browse flowers
        </Link>
      </div>
    )
  }

  const saved = savedItems.some((item) => item.productId === product.productId)

  async function addToBasket() {
    setError('')
    try {
      await addCartItem(product.productId, quantity)
      pushToast(`${product.name} added to your basket.`)
      openDrawer()
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggleSaved() {
    if (!user) {
      navigate('/login', { state: { from: product.href } })
      return
    }
    setError('')
    try {
      if (saved) await removeWishlist(product.productId)
      else await addWishlist(product.productId)
    } catch (err) {
      setError(err.message)
    }
  }

  async function publish(input) {
    const next = await addReview(product.productId, input)
    setReviews(next)
  }

  return (
    <div className="shop-wrap py-10">
      <p className="text-sm text-ink/70">
        <Link to="/shop" className="text-forest">
          Shop
        </Link>
        <span aria-hidden="true"> / </span>
        <Link to={`/shop?category=${product.category}`} className="text-forest">
          {product.categoryName}
        </Link>
      </p>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
        <Arrangement product={product} />
        <div>
          <h1 className="font-serif text-4xl sm:text-5xl">{product.name}</h1>
          <p className="mt-3 text-lg text-ink/80">{product.blurb}</p>
          <div className="mt-3">
            <Rating value={product.rating} count={product.reviewCount} />
          </div>
          <Price className="mt-4 text-2xl" pricePaise={product.pricePaise} compareAtPaise={product.compareAtPaise} />
          <p className="mt-4 text-ink/80">{product.description}</p>
          <ul className="mt-4 list-disc pl-5 text-ink/80">
            {product.includes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink/70">
            Occasions: {product.occasionNames.join(', ')}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="text-sm font-semibold" htmlFor="quantity">
              Quantity
            </label>
            <input
              id="quantity"
              className="field w-20"
              type="number"
              min="1"
              max={product.stock || 1}
              value={quantity}
              disabled={product.stock === 0}
              onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
            />
            <button type="button" className="btn-ink" disabled={product.stock === 0} onClick={addToBasket}>
              {product.stock === 0 ? 'Out of stock' : 'Add to basket'}
            </button>
            <button type="button" className="btn-line" onClick={toggleSaved}>
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-spine">{error}</p>}
        </div>
      </div>

      <section className="mt-14 max-w-3xl">
        <h2 className="font-serif text-3xl">Notes</h2>
        <ReviewList reviews={reviews} />
        {user ? (
          <ReviewForm onSubmit={publish} />
        ) : (
          <p className="mt-4 text-sm">
            <Link to="/login" state={{ from: product.href }} className="font-semibold text-forest">
              Sign in
            </Link>{' '}
            to leave a note.
          </p>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 font-serif text-3xl">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}
