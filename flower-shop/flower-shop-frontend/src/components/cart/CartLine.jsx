import { Link } from 'react-router-dom'
import { formatDate, formatINR } from '../../domain/money.js'
import { Arrangement } from '../catalog/Arrangement.jsx'

export function CartLine({ item, busy, onQuantity, onRemove }) {
  const over = item.kind === 'flower' && item.quantity > item.stock
  return (
    <article className="flex gap-4 border-b border-line py-4">
      <Link to={item.href} className="w-16 shrink-0 sm:w-20">
        <Arrangement product={item} />
      </Link>
      <div className="min-w-0 flex-1">
        <h3 className="font-serif text-xl leading-tight">
          <Link to={item.href} className="text-ink">
            {item.name}
          </Link>
        </h3>
        <p className="text-sm text-ink/70">{item.kind === 'decoration' ? 'Function decoration' : item.categoryName}</p>
        {item.eventDate && (
          <p className="text-sm text-ink/70">
            {formatDate(item.eventDate)}
            {item.venue ? ` · ${item.venue}` : ''}
          </p>
        )}
        <p className="mt-1 text-sm">{formatINR(item.pricePaise)}</p>
        {over && <p className="mt-1 text-sm text-spine">Only {item.stock} in stock. Lower the quantity.</p>}
        {item.stock === 0 && <p className="mt-1 text-sm text-spine">Out of stock.</p>}
        <div className="mt-3 flex items-center gap-3">
          {item.kind === 'flower' && (
            <div className="inline-flex border border-line">
              <button type="button" className="px-3 py-1" aria-label={`Decrease quantity of ${item.name}`} disabled={busy || item.quantity <= 1} onClick={() => onQuantity(item.quantity - 1)}>
                −
              </button>
              <span className="min-w-8 px-2 py-1 text-center" aria-live="polite">
                {item.quantity}
              </span>
              <button type="button" className="px-3 py-1" aria-label={`Increase quantity of ${item.name}`} disabled={busy || item.quantity >= item.stock} onClick={() => onQuantity(item.quantity + 1)}>
                +
              </button>
            </div>
          )}
          <button type="button" className="btn-quiet" disabled={busy} onClick={onRemove}>
            Remove
          </button>
        </div>
      </div>
      <p className="font-semibold">{formatINR(item.lineTotalPaise)}</p>
    </article>
  )
}
