import { formatINR } from '../../domain/money.js'

export function Price({ pricePaise, compareAtPaise, className = '' }) {
  const onSale = compareAtPaise && compareAtPaise > pricePaise
  return (
    <p className={className}>
      <span className="font-semibold">{formatINR(pricePaise)}</span>
      {onSale && <span className="ml-2 text-sm text-ink/50 line-through">{formatINR(compareAtPaise)}</span>}
    </p>
  )
}
