import { useState } from 'react'
import { formatDate } from '../../domain/money.js'
import { validateReview } from '../../domain/validators.js'
import { Field } from '../common/Field.jsx'
import { Rating } from './Rating.jsx'

export function ReviewList({ reviews }) {
  if (!reviews.length) return <p className="text-ink/70">No written notes yet. Be the first.</p>
  return (
    <ul className="mt-4 divide-y divide-line border-y border-line">
      {reviews.map((review) => (
        <li key={review.reviewId} className="py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{review.authorName}</p>
            <p className="text-sm text-ink/60">{formatDate(review.createdAt)}</p>
          </div>
          <div className="mt-1">
            <Rating value={review.rating} />
          </div>
          <p className="mt-2 text-ink/80">{review.body}</p>
        </li>
      ))}
    </ul>
  )
}

export function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState('5')
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event) {
    event.preventDefault()
    const check = validateReview({ rating: Number(rating), body })
    setErrors(check.errors)
    if (!check.ok) return
    setBusy(true)
    setMessage('')
    try {
      await onSubmit({ rating: Number(rating), body })
      setBody('')
      setMessage('Note saved.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 border border-line bg-card p-4" noValidate>
      <h3 className="font-serif text-2xl">Write a note</h3>
      <Field label="Rating" error={errors.rating}>
        <select className="field" value={rating} onChange={(event) => setRating(event.target.value)}>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} star{value > 1 ? 's' : ''}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Your note" error={errors.body}>
        <textarea className="field min-h-28" value={body} onChange={(event) => setBody(event.target.value)} />
      </Field>
      {message && <p className="text-sm">{message}</p>}
      <button type="submit" className="btn-ink w-fit" disabled={busy}>
        {busy ? 'Saving…' : 'Save note'}
      </button>
    </form>
  )
}
