const PRODUCTS_STATE_KEY = 'aura_products_state';
const ROUTE_STATE_KEY = 'aura_route';

export type ProductsPersistedState = {
  priceRange: [number, number];
  minRating: number;
  search: string;
  category: string;
  filter: string;
  page: number;
};

const defaultProductsState: ProductsPersistedState = {
  priceRange: [0, 10000],
  minRating: 0,
  search: '',
  category: '',
  filter: '',
  page: 1,
};

export function loadProductsState(): ProductsPersistedState {
  try {
    const raw = localStorage.getItem(PRODUCTS_STATE_KEY);
    if (!raw) return defaultProductsState;
    const data = JSON.parse(raw);
    return {
      priceRange: Array.isArray(data.priceRange) && data.priceRange.length === 2
        ? [Number(data.priceRange[0]) || 0, Number(data.priceRange[1]) || 10000]
        : defaultProductsState.priceRange,
      minRating: typeof data.minRating === 'number' ? data.minRating : defaultProductsState.minRating,
      search: typeof data.search === 'string' ? data.search : defaultProductsState.search,
      category: typeof data.category === 'string' ? data.category : defaultProductsState.category,
      filter: typeof data.filter === 'string' ? data.filter : defaultProductsState.filter,
      page: typeof data.page === 'number' && data.page >= 1 ? data.page : defaultProductsState.page,
    };
  } catch {
    return defaultProductsState;
  }
}

export function saveProductsState(state: ProductsPersistedState) {
  try {
    localStorage.setItem(PRODUCTS_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function saveRoute(fullPath: string) {
  try {
    if (fullPath && fullPath !== '/') {
      localStorage.setItem(ROUTE_STATE_KEY, fullPath);
    }
  } catch {
    // ignore
  }
}

export function loadRoute(): string | null {
  try {
    return localStorage.getItem(ROUTE_STATE_KEY);
  } catch {
    return null;
  }
}
