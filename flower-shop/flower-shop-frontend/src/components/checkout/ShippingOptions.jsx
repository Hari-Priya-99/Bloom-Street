import { formatINR } from '../../domain/money.js'
import { Alert } from '../common/EmptyState.jsx'

export function ShippingOptions({ methods, value, onChange, loading, error }) {
  if (loading) return <p className="text-sm text-ink/70">Checking this PIN code…</p>
  if (error) return <Alert>{error.message}</Alert>
  if (!methods.length) return <p className="text-sm text-ink/70">Enter a PIN code to see delivery options.</p>
  return (
    <fieldset className="grid gap-2">
      <legend className="label">Delivery</legend>
      {methods.map((method) => (
        <label key={method.methodId} className="flex items-center justify-between gap-3 border border-line bg-card px-3 py-2">
          <span className="flex items-center gap-2">
            <input
              type="radio"
              name="shipping"
              checked={value === method.methodId}
              onChange={() => onChange(method.methodId)}
            />
            <span>
              <span className="block font-semibold">{method.label}</span>
              <span className="block text-sm text-ink/70">{method.eta}</span>
            </span>
          </span>
          <span className="font-semibold">{method.pricePaise === 0 ? 'Free' : formatINR(method.pricePaise)}</span>
        </label>
      ))}
    </fieldset>
  )
}
