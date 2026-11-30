import { useState } from 'react'

export function CouponForm({ coupon, onApply, onRemove }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function apply(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onApply(code)
      setCode('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (coupon) {
    return (
      <p className="flex items-center justify-between gap-3 border border-forest bg-moss px-3 py-2 text-sm">
        <span>
          Coupon <strong>{coupon.code}</strong> applied ({coupon.percent}% off the goods)
        </span>
        <button
          type="button"
          className="btn-quiet"
          disabled={busy}
          onClick={() => {
            setBusy(true)
            Promise.resolve()
              .then(() => onRemove())
              .finally(() => setBusy(false))
          }}
        >
          Remove
        </button>
      </p>
    )
  }

  return (
    <form onSubmit={apply} className="grid gap-2">
      <label className="label" htmlFor="coupon">
        Coupon
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          className="field"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="BLOOM10"
          autoComplete="off"
        />
        <button type="submit" className="btn-line" disabled={busy || !code.trim()}>
          Apply
        </button>
      </div>
      <p className="text-xs text-ink/60">Try BLOOM10 for 10% off the goods.</p>
      {error && <p className="field-error">{error}</p>}
    </form>
  )
}
