import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Field } from '../components/common/Field.jsx'
import { validateLogin } from '../domain/validators.js'
import { useTitle } from '../hooks/useTitle.js'
import { login } from '../services/session.js'

export default function LoginPage() {
  useTitle('Sign in')
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  async function submit(event) {
    event.preventDefault()
    const check = validateLogin(form)
    setErrors(check.errors)
    if (!check.ok) return
    setBusy(true)
    setFormError('')
    try {
      await login(form.email, form.password)
      navigate(location.state?.from || '/account')
    } catch (error) {
      setFormError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="shop-wrap py-12">
      <div className="mx-auto max-w-md">
        <h1 className="font-serif text-4xl">Sign in</h1>
        <p className="mt-2 text-sm text-ink/75">
          Demo customer: <span className="font-semibold">guest@bloomstreet.test</span> / <span className="font-semibold">bloom</span>
        </p>
        {location.state?.registered && <p className="mt-2 text-sm">Account created. Sign in to continue.</p>}
        <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
          <Field label="Email" error={errors.email}>
            <input className="field" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
          </Field>
          <Field label="Password" error={errors.password}>
            <input className="field" type="password" value={form.password} onChange={set('password')} autoComplete="current-password" />
          </Field>
          {formError && <p className="text-sm text-spine">{formError}</p>}
          <button type="submit" className="btn-ink w-fit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-4 text-sm">
          New here?{' '}
          <Link to="/register" className="font-semibold text-forest">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
