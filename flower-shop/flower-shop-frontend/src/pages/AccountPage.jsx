import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { OrderTable } from '../components/account/OrderTable.jsx'
import { PasswordForm, ProfileForm } from '../components/account/ProfileForm.jsx'
import { ProductGrid } from '../components/catalog/ProductGrid.jsx'
import { AddressForm, emptyAddress } from '../components/checkout/AddressForm.jsx'
import { AddressList } from '../components/checkout/AddressList.jsx'
import { RequireAuth } from '../components/common/RequireAuth.jsx'
import { validateAddress } from '../domain/validators.js'
import { useLive } from '../hooks/useLive.js'
import { useTitle } from '../hooks/useTitle.js'
import {
  changePassword,
  currentUser,
  deleteAddress,
  listAddresses,
  listOrders,
  readWishlist,
  refreshUser,
  removeWishlist,
  saveAddress,
  updateProfile,
} from '../services/session.js'

const tabs = [
  { id: 'profile', label: 'Profile' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'orders', label: 'Orders' },
]

export default function AccountPage() {
  useTitle('Account')
  return (
    <RequireAuth>
      <AccountScreen />
    </RequireAuth>
  )
}

function AccountScreen() {
  const user = useLive(currentUser)
  const items = useLive(readWishlist)
  const [params, setParams] = useSearchParams()
  const tab = tabs.some((item) => item.id === params.get('tab')) ? params.get('tab') : 'profile'
  const [addresses, setAddresses] = useState([])
  const [orders, setOrders] = useState([])
  const [draft, setDraft] = useState(emptyAddress)
  const [editing, setEditing] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancel = false
    refreshUser()
    listAddresses()
      .then((next) => {
        if (!cancel) setAddresses(next)
      })
      .catch(() => {})
    listOrders()
      .then((next) => {
        if (!cancel) setOrders(next)
      })
      .catch(() => {})
    return () => {
      cancel = true
    }
  }, [])

  if (!user) return <div className="shop-wrap py-10 text-ink/70">Loading your account…</div>

  function selectTab(id) {
    setParams(id === 'profile' ? {} : { tab: id })
  }

  async function save(event) {
    event.preventDefault()
    const check = validateAddress(draft)
    setErrors(check.errors)
    if (!check.ok) return
    setMessage('')
    try {
      const next = await saveAddress(draft, editing || undefined)
      setAddresses(next)
      setDraft(emptyAddress)
      setEditing('')
      setMessage(editing ? 'Address updated.' : 'Address saved.')
    } catch (error) {
      setMessage(error.message)
      setErrors(error.details?.fields || {})
    }
  }

  function beginEdit(address) {
    setEditing(address.addressId)
    setDraft({
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    })
  }

  async function removeAddress(addressId) {
    try {
      setAddresses(await deleteAddress(addressId))
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <div className="shop-wrap py-10">
      <h1 className="font-serif text-4xl">Hello, {user.name.split(' ')[0]}</h1>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist">
        {tabs.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} className={tab === item.id ? 'btn-ink' : 'btn-line'} onClick={() => selectTab(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'profile' && (
          <>
            <ProfileForm user={user} onSave={updateProfile} />
            <PasswordForm onSave={changePassword} />
          </>
        )}

        {tab === 'addresses' && (
          <div className="grid gap-8 lg:grid-cols-2">
            <AddressList addresses={addresses} onEdit={beginEdit} onDelete={removeAddress} />
            <form onSubmit={save} className="grid gap-4" noValidate>
              <h2 className="font-serif text-2xl">{editing ? 'Edit address' : 'New address'}</h2>
              <AddressForm value={draft} onChange={setDraft} errors={errors} />
              {message && <p className="text-sm">{message}</p>}
              <div className="flex gap-3">
                <button type="submit" className="btn-ink">
                  {editing ? 'Update address' : 'Save address'}
                </button>
                {editing && (
                  <button
                    type="button"
                    className="btn-line"
                    onClick={() => {
                      setEditing('')
                      setDraft(emptyAddress)
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {tab === 'wishlist' &&
          (items.length ? (
            <div>
              <ProductGrid products={items} />
              <ul className="mt-4 flex flex-wrap gap-3 text-sm">
                {items.map((product) => (
                  <li key={product.productId}>
                    <button type="button" className="btn-quiet" onClick={() => removeWishlist(product.productId)}>
                      Remove {product.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-ink/75">Your wishlist is empty. Save an arrangement from its page.</p>
          ))}

        {tab === 'orders' && <OrderTable orders={orders} />}
      </div>
    </div>
  )
}
