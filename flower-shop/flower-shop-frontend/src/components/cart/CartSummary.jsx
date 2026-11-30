import { formatINR } from '../../domain/money.js'

function Row({ label, value, hint }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <div>
        <p>{label}</p>
        {hint && <p className="text-xs text-ink/60">{hint}</p>}
      </div>
      <p className="font-semibold">{value}</p>
    </div>
  )
}

export function CartSummary({ totals, note, children }) {
  if (!totals) return null
  return (
    <aside className="h-fit border border-line bg-card p-4">
      <h2 className="font-serif text-2xl">Summary</h2>
      <div className="mt-3 divide-y divide-line">
        <Row label="Subtotal" value={formatINR(totals.subtotalPaise)} />
        <Row
          label="Discount"
          value={totals.discountPaise ? `−${formatINR(totals.discountPaise)}` : formatINR(0)}
          hint={totals.coupon ? totals.coupon.code : undefined}
        />
        <Row label="Shipping" value={formatINR(totals.shippingPaise)} hint={note || totals.shippingNote} />
        <Row label="GST" value={formatINR(totals.gstPaise)} hint={totals.gstLabel} />
      </div>
      <p className="mt-3 flex items-center justify-between border-t border-ink pt-3 text-lg font-semibold">
        <span>Total</span>
        <span>{formatINR(totals.totalPaise)}</span>
      </p>
      {children && <div className="mt-4">{children}</div>}
    </aside>
  )
}
