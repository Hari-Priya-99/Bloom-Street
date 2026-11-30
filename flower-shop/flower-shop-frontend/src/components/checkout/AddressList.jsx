import { formatPhone } from '../../domain/validators.js'

export function AddressList({ addresses, selectedId, onSelect, onDelete, onEdit }) {
  if (!addresses.length) return <p className="text-sm text-ink/70">No saved addresses yet.</p>
  return (
    <ul className="grid gap-3">
      {addresses.map((address) => {
        const selected = address.addressId === selectedId
        return (
          <li key={address.addressId} className={`border p-3 ${selected ? 'border-forest bg-moss' : 'border-line bg-card'}`}>
            <label className="flex gap-3">
              {onSelect && (
                <input
                  type="radio"
                  name="saved-address"
                  className="mt-1"
                  checked={selected}
                  onChange={() => onSelect(address.addressId)}
                />
              )}
              <span>
                <span className="block font-semibold">
                  {address.fullName}
                  {address.isDefault && <span className="ml-2 text-xs uppercase tracking-wide text-forest">Default</span>}
                </span>
                <span className="block text-sm text-ink/80">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state} {address.pincode}
                </span>
                <span className="block text-sm text-ink/70">{formatPhone(address.phone)}</span>
              </span>
            </label>
            {(onEdit || onDelete) && (
              <div className="mt-2 flex gap-3">
                {onEdit && (
                  <button type="button" className="btn-quiet" onClick={() => onEdit(address)}>
                    Edit
                  </button>
                )}
                {onDelete && (
                  <button type="button" className="btn-quiet" onClick={() => onDelete(address.addressId)}>
                    Delete
                  </button>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
