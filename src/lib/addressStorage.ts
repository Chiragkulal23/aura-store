const ADDRESS_STORAGE_KEY = 'aura_delivery_address';

export interface StoredAddress {
  fullName: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
}

const emptyAddress: StoredAddress = {
  fullName: '',
  phone: '',
  streetAddress: '',
  city: '',
  state: '',
  pincode: '',
  landmark: '',
};

export function loadAddress(): StoredAddress {
  try {
    const raw = localStorage.getItem(ADDRESS_STORAGE_KEY);
    if (!raw) return { ...emptyAddress };
    const data = JSON.parse(raw);
    return {
      fullName: typeof data.fullName === 'string' ? data.fullName : '',
      phone: typeof data.phone === 'string' ? data.phone : '',
      streetAddress: typeof data.streetAddress === 'string' ? data.streetAddress : '',
      city: typeof data.city === 'string' ? data.city : '',
      state: typeof data.state === 'string' ? data.state : '',
      pincode: typeof data.pincode === 'string' ? data.pincode : '',
      landmark: typeof data.landmark === 'string' ? data.landmark : '',
    };
  } catch {
    return { ...emptyAddress };
  }
}

export function saveAddress(address: StoredAddress): void {
  try {
    localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(address));
  } catch {
    // ignore
  }
}

export function clearAddress(): void {
  try {
    localStorage.removeItem(ADDRESS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasStoredAddress(): boolean {
  const a = loadAddress();
  return !!(a.fullName && a.phone && a.streetAddress && a.city && a.state && a.pincode);
}
