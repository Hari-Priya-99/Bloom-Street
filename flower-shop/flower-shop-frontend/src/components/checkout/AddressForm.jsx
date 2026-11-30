import { indianStates } from '../../domain/states.js'
import { Field } from '../common/Field.jsx'

export const emptyAddress = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: 'Karnataka',
  pincode: '',
}

export function AddressForm({ value, onChange, errors = {} }) {
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value })
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Recipient name" error={errors.fullName}>
        <input className="field" value={value.fullName} onChange={set('fullName')} autoComplete="name" />
      </Field>
      <Field label="Mobile" error={errors.phone} hint="10-digit Indian mobile">
        <input className="field" value={value.phone} onChange={set('phone')} inputMode="numeric" autoComplete="tel" />
      </Field>
      <Field label="Address line 1" error={errors.line1}>
        <input className="field" value={value.line1} onChange={set('line1')} autoComplete="address-line1" />
      </Field>
      <Field label="Address line 2" error={errors.line2}>
        <input className="field" value={value.line2} onChange={set('line2')} autoComplete="address-line2" />
      </Field>
      <Field label="City" error={errors.city}>
        <input className="field" value={value.city} onChange={set('city')} autoComplete="address-level2" />
      </Field>
      <Field label="State" error={errors.state}>
        <select className="field" value={value.state} onChange={set('state')} autoComplete="address-level1">
          {indianStates.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
      </Field>
      <Field label="PIN code" error={errors.pincode}>
        <input className="field" value={value.pincode} onChange={set('pincode')} inputMode="numeric" autoComplete="postal-code" />
      </Field>
    </div>
  )
}
