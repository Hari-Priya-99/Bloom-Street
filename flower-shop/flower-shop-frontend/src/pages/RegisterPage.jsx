import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Field } from '../components/common/Field.jsx'
import { validateRegister } from '../domain/validators.js'
import { useTitle } from '../hooks/useTitle.js'
import { registerAccount } from '../services/session.js'

export default function RegisterPage() {
  useTitle('Create account')
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  async function submit(event) {
    event.preventDefault()
    const check = validateRegister(form)
    setErrors(check.errors)
    if (!check.ok) return
    setBusy(true)
    setFormError('')
    try {
      await registerAccount({ name: form.fullName, email: form.email, phone: form.phone, password: form.password })
      navigate('/login', { state: { registered: true } })
    } catch (error) {
      setFormError(error.message)
      setErrors(error.details?.fields || {})
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="shop-wrap py-12">
      <div className="mx-auto max-w-md">
        <h1 className="font-serif text-4xl">Create an account</h1>
        <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
          <Field label="Name" error={errors.fullName || errors.name}>
            <input className="field" value={form.fullName} onChange={set('fullName')} autoComplete="name" />
          </Field>
          <Field label="Email" error={errors.email}>
            <input className="field" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
          </Field>
          <Field label="Mobile" error={errors.phone}>
            <input className="field" value={form.phone} onChange={set('phone')} inputMode="numeric" autoComplete="tel" />
          </Field>
          <Field label="Password" error={errors.password} hint="At least 8 characters">
            <input className="field" type="password" value={form.password} onChange={set('password')} autoComplete="new-password" />
          </Field>
          {formError && <p className="text-sm text-spine">{formError}</p>}
          <button type="submit" className="btn-ink w-fit" disabled={busy}>
            {busy ? 'Creating…' : 'Create account'}
          </button>
        </form>
        <p className="mt-4 text-sm">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-forest">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
