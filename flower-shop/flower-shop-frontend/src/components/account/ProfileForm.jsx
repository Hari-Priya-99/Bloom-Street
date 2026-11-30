import { useState } from 'react'
import { validatePasswordChange, validateProfile } from '../../domain/validators.js'
import { Field } from '../common/Field.jsx'

export function ProfileForm({ user, onSave }) {
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const check = validateProfile({ name, phone })
    setErrors(check.errors)
    if (!check.ok) return
    setBusy(true)
    setMessage('')
    try {
      await onSave({ name, phone })
      setMessage('Profile updated.')
    } catch (error) {
      setMessage(error.message)
      setErrors(error.details?.fields || {})
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid max-w-lg gap-4" noValidate>
      <Field label="Name" error={errors.name}>
        <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field label="Email">
        <input className="field" value={user.email} disabled />
      </Field>
      <Field label="Mobile" error={errors.phone}>
        <input className="field" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="numeric" />
      </Field>
      {message && <p className="text-sm">{message}</p>}
      <button type="submit" className="btn-ink w-fit" disabled={busy}>
        {busy ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  )
}

export function PasswordForm({ onSave }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  async function submit(event) {
    event.preventDefault()
    const check = validatePasswordChange(form)
    setErrors(check.errors)
    if (!check.ok) return
    setBusy(true)
    setMessage('')
    try {
      await onSave({ currentPassword: form.currentPassword, newPassword: form.newPassword })
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setMessage('Password updated.')
    } catch (error) {
      setMessage(error.message)
      setErrors(error.details?.fields || {})
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 grid max-w-lg gap-4 border-t border-line pt-6" noValidate>
      <h3 className="font-serif text-2xl">Password</h3>
      <Field label="Current password" error={errors.currentPassword}>
        <input className="field" type="password" value={form.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" />
      </Field>
      <Field label="New password" error={errors.newPassword}>
        <input className="field" type="password" value={form.newPassword} onChange={set('newPassword')} autoComplete="new-password" />
      </Field>
      <Field label="Confirm new password" error={errors.confirmPassword}>
        <input className="field" type="password" value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />
      </Field>
      {message && <p className="text-sm">{message}</p>}
      <button type="submit" className="btn-ink w-fit" disabled={busy}>
        {busy ? 'Saving…' : 'Change password'}
      </button>
    </form>
  )
}
