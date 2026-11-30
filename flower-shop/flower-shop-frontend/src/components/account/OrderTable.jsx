import { Link } from 'react-router-dom'
import { formatDate, formatINR } from '../../domain/money.js'

const labels = {
  placed: 'Placed',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function statusLabel(status) {
  return labels[status] || status
}

export function OrderTable({ orders }) {
  if (!orders.length) return <p className="text-ink/70">No orders yet.</p>
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="bg-moss">
          <tr>
            <th className="px-3 py-2 font-semibold">Order</th>
            <th className="px-3 py-2 font-semibold">Date</th>
            <th className="px-3 py-2 font-semibold">Status</th>
            <th className="px-3 py-2 font-semibold">Total</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.orderId} className="border-t border-line">
              <td className="px-3 py-3">
                <Link to={`/account/orders/${order.orderId}`} className="font-semibold text-forest">
                  {order.orderId}
                </Link>
              </td>
              <td className="px-3 py-3">{formatDate(order.createdAt)}</td>
              <td className="px-3 py-3">{statusLabel(order.status)}</td>
              <td className="px-3 py-3">{formatINR(order.totalPaise)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
