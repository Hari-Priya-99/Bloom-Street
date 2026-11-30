import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Field } from '../components/common/Field.jsx'
import { shop } from '../content/shop.js'
import { validateMessage, validateTrack } from '../domain/validators.js'
import { useTitle } from '../hooks/useTitle.js'
import { findGuestOrder, saveMessage } from '../services/session.js'

export default function ContactPage() {
  useTitle('Contact')
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [errors, setErrors] = useState({})
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [lookup, setLookup] = useState({ orderId: '', phone: '' })
  const [lookupErrors, setLookupErrors] = useState({})
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  async function send(event) {
    event.preventDefault()
    const check = validateMessage(form)
    setErrors(check.errors)
    if (!check.ok) return
    setBusy(true)
    try {
      const saved = await saveMessage(form)
      setNote(saved.message)
      setForm({ name: '', email: '', phone: '', message: '' })
    } catch (error) {
      setNote(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function track(event) {
    event.preventDefault()
    const check = validateTrack(lookup)
    setLookupErrors(check.errors)
    if (!check.ok) return
    setBusy(true)
    try {
      const found = await findGuestOrder(lookup.orderId, lookup.phone)
      navigate(`/orders/${found.orderId}?phone=${encodeURIComponent(lookup.phone)}`)
    } catch (error) {
      setLookupErrors({ form: error.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="shop-wrap grid gap-12 py-10 lg:grid-cols-2">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-forest">Visit</p>
        <h1 className="mt-2 font-serif text-4xl">The shop on Church Street</h1>
        <p className="mt-4 text-ink/80">
          {shop.addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <ul className="mt-4">
          {shop.hours.map((row) => (
            <li key={row.days}>
              {row.days}: {row.hours}
            </li>
          ))}
        </ul>
        <p className="mt-4">{shop.phoneDisplay}</p>
        <p>{shop.email}</p>
        <form onSubmit={send} className="mt-8 grid gap-4" noValidate>
          <h2 className="font-serif text-2xl">Write to the bench</h2>
          <Field label="Name" error={errors.name}>
            <input className="field" value={form.name} onChange={set('name')} />
          </Field>
          <Field label="Email" error={errors.email}>
            <input className="field" type="email" value={form.email} onChange={set('email')} />
          </Field>
          <Field label="Mobile" error={errors.phone} hint="Optional">
            <input className="field" value={form.phone} onChange={set('phone')} inputMode="numeric" />
          </Field>
          <Field label="Message" error={errors.message}>
            <textarea className="field min-h-32" value={form.message} onChange={set('message')} />
          </Field>
          {note && <p className="text-sm">{note}</p>}
          <button type="submit" className="btn-ink w-fit" disabled={busy}>
            Send
          </button>
        </form>
      </section>
      <section>
        <h2 className="font-serif text-3xl">Find an order</h2>
        <p className="mt-2 text-ink/75">Use the order id and the mobile number from checkout. The demo orders use 9845012345.</p>
        <form onSubmit={track} className="mt-6 grid gap-4" noValidate>
          <Field label="Order id" error={lookupErrors.orderId}>
            <input className="field" value={lookup.orderId} onChange={(event) => setLookup({ ...lookup, orderId: event.target.value })} placeholder="BS-10421" />
          </Field>
          <Field label="Mobile" error={lookupErrors.phone}>
            <input className="field" value={lookup.phone} onChange={(event) => setLookup({ ...lookup, phone: event.target.value })} inputMode="numeric" />
          </Field>
          {lookupErrors.form && <p className="text-sm text-spine">{lookupErrors.form}</p>}
          <button type="submit" className="btn-line w-fit" disabled={busy}>
            Look up
          </button>
        </form>
      </section>
    </div>
  )
}
