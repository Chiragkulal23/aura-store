import type { StoredAddress } from '@/lib/addressStorage';

const emptyAddress: StoredAddress = {
  fullName: '',
  phone: '',
  streetAddress: '',
  city: '',
  state: '',
  pincode: '',
  landmark: '',
};

type AddressFormProps = {
  value: StoredAddress;
  onChange: (address: StoredAddress) => void;
  onSave?: () => void;
  onClear?: () => void;
  showSaveButton?: boolean;
  showClearButton?: boolean;
  /** When true, only show fields (e.g. inside Checkout); Save/Clear shown by parent if needed */
  compact?: boolean;
};

const inputClass =
  'w-full border border-input rounded-lg px-4 py-3 text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:border-primary';

const AddressForm = ({
  value,
  onChange,
  onSave,
  onClear,
  showSaveButton = true,
  showClearButton = false,
  compact = false,
}: AddressFormProps) => {
  const set = (key: keyof StoredAddress) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...value, [key]: e.target.value });

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="address-fullName" className="block text-sm font-medium text-foreground mb-1">
          Full name
        </label>
        <input
          id="address-fullName"
          name="fullName"
          type="text"
          placeholder="Full name"
          value={value.fullName}
          onChange={set('fullName')}
          className={inputClass}
          required
        />
      </div>
      <div>
        <label htmlFor="address-phone" className="block text-sm font-medium text-foreground mb-1">
          Phone number
        </label>
        <input
          id="address-phone"
          name="phone"
          type="tel"
          placeholder="Phone number"
          value={value.phone}
          onChange={set('phone')}
          className={inputClass}
          required
        />
      </div>
      <div>
        <label htmlFor="address-street" className="block text-sm font-medium text-foreground mb-1">
          Street address
        </label>
        <textarea
          id="address-street"
          name="streetAddress"
          placeholder="Street address"
          value={value.streetAddress}
          onChange={set('streetAddress')}
          className={`${inputClass} min-h-[80px]`}
          rows={3}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="address-city" className="block text-sm font-medium text-foreground mb-1">
            City
          </label>
          <input
            id="address-city"
            name="city"
            type="text"
            placeholder="City"
            value={value.city}
            onChange={set('city')}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor="address-state" className="block text-sm font-medium text-foreground mb-1">
            State
          </label>
          <input
            id="address-state"
            name="state"
            type="text"
            placeholder="State"
            value={value.state}
            onChange={set('state')}
            className={inputClass}
            required
          />
        </div>
      </div>
      <div>
        <label htmlFor="address-pincode" className="block text-sm font-medium text-foreground mb-1">
          Pincode / ZIP code
        </label>
        <input
          id="address-pincode"
          name="pincode"
          type="text"
          placeholder="Pincode / ZIP"
          value={value.pincode}
          onChange={set('pincode')}
          className={inputClass}
          required
        />
      </div>
      <div>
        <label htmlFor="address-landmark" className="block text-sm font-medium text-foreground mb-1">
          Landmark <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <input
          id="address-landmark"
          name="landmark"
          type="text"
          placeholder="Landmark or delivery instructions"
          value={value.landmark}
          onChange={set('landmark')}
          className={inputClass}
        />
      </div>
      {!compact && (showSaveButton || showClearButton) && (
        <div className="flex flex-wrap gap-2 pt-2">
          {showSaveButton && onSave && (
            <button
              type="button"
              onClick={onSave}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
            >
              Save Address
            </button>
          )}
          {showClearButton && onClear && (
            <button
              type="button"
              onClick={onClear}
              className="px-4 py-2 rounded-lg border border-border text-foreground text-sm hover:bg-muted transition-colors"
            >
              Clear address
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default AddressForm;
export { emptyAddress };
