import { formatDate } from '../../domain/money.js'
import { statusLabel } from './OrderTable.jsx'

const flow = ['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered']

export function StatusTimeline({ order }) {
  if (order.status === 'cancelled') {
    return (
      <ol className="grid gap-3">
        {order.timeline.map((step) => (
          <li key={`${step.status}-${step.at}`} className="border border-spine bg-card px-3 py-2">
            <p className="font-semibold">{step.label}</p>
            <p className="text-sm text-ink/70">{formatDate(step.at)}</p>
          </li>
        ))}
      </ol>
    )
  }

  const current = flow.indexOf(order.status)
  return (
    <ol className="grid gap-3 sm:grid-cols-5">
      {flow.map((status, index) => {
        const done = current >= index
        const stamp = order.timeline.find((step) => step.status === status)
        return (
          <li key={status} className={`border px-3 py-3 ${done ? 'border-forest bg-moss' : 'border-line bg-card text-ink/50'}`}>
            <p className="text-sm font-semibold">{statusLabel(status)}</p>
            <p className="text-xs">{stamp ? formatDate(stamp.at) : done ? '' : 'Waiting'}</p>
          </li>
        )
      })}
    </ol>
  )
}
