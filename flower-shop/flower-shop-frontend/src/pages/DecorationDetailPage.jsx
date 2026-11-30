import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Arrangement } from '../components/catalog/Arrangement.jsx'
import { Rating } from '../components/catalog/Rating.jsx'
import { ReviewList } from '../components/catalog/ReviewList.jsx'
import { Field } from '../components/common/Field.jsx'
import { Price } from '../components/common/Price.jsx'
import { formatINR } from '../domain/money.js'
import { validateEnquiry, validateEventBooking } from '../domain/validators.js'
import { ProductGrid } from '../components/catalog/ProductGrid.jsx'
import { useTitle } from '../hooks/useTitle.js'
import { getRelatedProducts, getSingleProduct } from '../services/allapi.js'
import { apiOk } from '../services/apiResult.js'
import { addCartItem, saveEnquiry } from '../services/session.js'
import { openDrawer, pushToast } from '../ui/screen.js'

function minDate(leadDays) {
  const date = new Date()
  date.setDate(date.getDate() + leadDays)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export default function DecorationDetailPage() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [status, setStatus] = useState('loading')
  const [booking, setBooking] = useState({ eventDate: '', venue: '', note: '' })
  const [errors, setErrors] = useState({})
  const [enquiry, setEnquiry] = useState({ fullName: '', email: '', phone: '', eventDate: '', message: '' })
  const [enquiryErrors, setEnquiryErrors] = useState({})
  const [enquiryNote, setEnquiryNote] = useState('')
  const [requestSlug, setRequestSlug] = useState(slug)
  useTitle(product?.name || 'Decoration')

  if (slug !== requestSlug) {
    setRequestSlug(slug)
    setStatus('loading')
    setProduct(null)
  }

  useEffect(() => {
    let cancel = false
    Promise.all([getSingleProduct(slug), getRelatedProducts(slug)]).then(([one, more]) => {
      if (cancel) return
      if (!apiOk(one) || one.data.product?.kind !== 'decoration') {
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
        <p className="text-ink/70">Loading the package…</p>
      </div>
    )
  }

  if (status !== 'ready' || !product) {
    return (
      <div className="shop-wrap py-16">
        <h1 className="font-serif text-4xl">That package is not listed.</h1>
        <Link to="/decorations" className="btn-ink mt-6">
          See decoration packages
        </Link>
      </div>
    )
  }

  const earliest = minDate(product.leadDays)

  async function addPackage(event) {
    event.preventDefault()
    const check = validateEventBooking({ ...booking, leadDays: product.leadDays })
    setErrors(check.errors)
    if (!check.ok) return
    try {
      await addCartItem(product.productId, 1, booking)
      pushToast(`${product.name} added to your basket.`)
      openDrawer()
    } catch (err) {
      setErrors({ form: err.message })
    }
  }

  async function sendEnquiry(event) {
    event.preventDefault()
    const check = validateEnquiry(enquiry)
    setEnquiryErrors(check.errors)
    if (!check.ok) return
    try {
      const saved = await saveEnquiry({ ...enquiry, package: product.name })
      setEnquiryNote(saved.message)
      setEnquiry({ fullName: '', email: '', phone: '', eventDate: '', message: '' })
    } catch (err) {
      setEnquiryNote(err.message)
    }
  }

  return (
    <div className="shop-wrap py-10">
      <p className="text-sm text-ink/70">
        <Link to="/decorations" className="text-forest">
          Decorations
        </Link>
        <span aria-hidden="true"> / </span>
        {product.categoryName}
      </p>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
        <Arrangement product={product} />
        <div>
          <h1 className="font-serif text-4xl sm:text-5xl">{product.name}</h1>
          <div className="mt-3">
            <Rating value={product.rating} count={product.reviewCount} />
          </div>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.14em] text-forest">Starting at</p>
          <Price className="text-2xl" pricePaise={product.pricePaise} />
          <p className="mt-2 text-sm text-ink/70">Lead time {product.leadDays} days · {formatINR(product.pricePaise)} before any site visit</p>
          <p className="mt-4 text-ink/80">{product.description}</p>
          <ul className="mt-4 list-disc pl-5 text-ink/80">
            {product.includes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <form onSubmit={addPackage} className="mt-6 grid gap-4 border border-line bg-card p-4" noValidate>
            <h2 className="font-serif text-2xl">Book this package</h2>
            <Field label="Event date" error={errors.eventDate}>
              <input className="field" type="date" min={earliest} value={booking.eventDate} onChange={(event) => setBooking({ ...booking, eventDate: event.target.value })} />
            </Field>
            <Field label="Venue area" error={errors.venue} hint="Neighbourhood or hall name is enough.">
              <input className="field" value={booking.venue} onChange={(event) => setBooking({ ...booking, venue: event.target.value })} />
            </Field>
            <Field label="Note" hint="Colours, timing, or access.">
              <textarea className="field min-h-24" value={booking.note} onChange={(event) => setBooking({ ...booking, note: event.target.value })} />
            </Field>
            {errors.form && <p className="text-sm text-spine">{errors.form}</p>}
            <button type="submit" className="btn-ink w-fit">
              Add to basket
            </button>
          </form>
        </div>
      </div>

      <section className="mt-14 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="font-serif text-3xl">Notes</h2>
          <ReviewList reviews={reviews} />
        </div>
        <form onSubmit={sendEnquiry} className="grid gap-4 border border-line bg-card p-4" noValidate>
          <h2 className="font-serif text-3xl">A different design</h2>
          <p className="text-sm text-ink/75">Tell us what the function needs. The shop keeps the note.</p>
          <Field label="Name" error={enquiryErrors.fullName}>
            <input className="field" value={enquiry.fullName} onChange={(event) => setEnquiry({ ...enquiry, fullName: event.target.value })} />
          </Field>
          <Field label="Email" error={enquiryErrors.email}>
            <input className="field" type="email" value={enquiry.email} onChange={(event) => setEnquiry({ ...enquiry, email: event.target.value })} />
          </Field>
          <Field label="Mobile" error={enquiryErrors.phone}>
            <input className="field" value={enquiry.phone} onChange={(event) => setEnquiry({ ...enquiry, phone: event.target.value })} inputMode="numeric" />
          </Field>
          <Field label="Preferred date" error={enquiryErrors.eventDate}>
            <input className="field" type="date" value={enquiry.eventDate} onChange={(event) => setEnquiry({ ...enquiry, eventDate: event.target.value })} />
          </Field>
          <Field label="What should the flowers do?" error={enquiryErrors.message}>
            <textarea className="field min-h-28" value={enquiry.message} onChange={(event) => setEnquiry({ ...enquiry, message: event.target.value })} />
          </Field>
          {enquiryNote && <p className="text-sm">{enquiryNote}</p>}
          <button type="submit" className="btn-line w-fit">
            Save enquiry
          </button>
        </form>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 font-serif text-3xl">Other packages</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}
