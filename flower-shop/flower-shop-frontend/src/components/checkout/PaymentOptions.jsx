import { useState } from 'react'
import { Field } from '../common/Field.jsx'

const methods = [
  { id: 'upi', label: 'UPI' },
  { id: 'card', label: 'Debit or credit card' },
  { id: 'cod', label: 'Cash on delivery' },
]

export function PaymentOptions({ value, onChange, error }) {
  const [upiId, setUpiId] = useState('')
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' })

  return (
    <fieldset className="grid gap-3">
      <legend className="label">Payment</legend>
      <p className="text-sm text-ink/70">Demo checkout. Nothing is charged. Card and UPI values stay in this browser and are not sent.</p>
      {methods.map((method) => (
        <label key={method.id} className="flex items-center gap-2 border border-line bg-card px-3 py-2">
          <input type="radio" name="payment" checked={value === method.id} onChange={() => onChange(method.id)} />
          <span className="font-semibold">{method.label}</span>
        </label>
      ))}
      {value === 'upi' && (
        <Field label="UPI ID" hint="Not included in the order.">
          <input className="field" value={upiId} autoComplete="off" onChange={(event) => setUpiId(event.target.value)} placeholder="name@upi" />
        </Field>
      )}
      {value === 'card' && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Card number" hint="Not sent.">
            <input
              className="field"
              inputMode="numeric"
              autoComplete="off"
              value={card.number}
              onChange={(event) => setCard({ ...card, number: event.target.value })}
            />
          </Field>
          <Field label="Expiry">
            <input className="field" autoComplete="off" value={card.expiry} onChange={(event) => setCard({ ...card, expiry: event.target.value })} placeholder="MM/YY" />
          </Field>
          <Field label="CVV">
            <input className="field" autoComplete="off" inputMode="numeric" value={card.cvv} onChange={(event) => setCard({ ...card, cvv: event.target.value })} />
          </Field>
        </div>
      )}
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  )
}
