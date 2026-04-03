import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { loadProductsState, saveProductsState } from '@/lib/persistState';
import { productAPI } from '@/api/config';
import type { Product } from '@/types';

const SAVE_DEBOUNCE_MS = 400;
const PER_PAGE = 12;

function mapBackendProduct(p: any): Product {
  const stock = p.stock ?? 0;
  const isOnSale = Boolean(p.isOnSale);
  const isNewArrival = Boolean(p.isNewArrival);
  const isFeatured = Boolean(p.isFeatured);
  let badge: 'sale' | 'new' | 'sold' | undefined;
  if (stock === 0) badge = 'sold';
  else if (isOnSale) badge = 'sale';
  else if (isNewArrival) badge = 'new';
  return {
    id: String(p._id ?? p.id),
    name: p.name ?? '',
    price: p.price ?? 0,
    description: p.description ?? '',
    images: p.imageUrl ? [p.imageUrl] : [],
    category: p.category ?? '',
    rating: p.rating ?? 0,
    reviewCount: p.reviewCount ?? 0,
    stock,
    badge,
    isOnSale,
    isNewArrival,
    isFeatured,
    createdAt: p.createdAt,
  };
}

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const categoryFilter = searchParams.get('category') || '';
  const filterType = searchParams.get('filter') || '';

  const persisted = loadProductsState();
  const [priceRange, setPriceRange] = useState<[number, number]>(persisted.priceRange);
  const [selectedCategory, setSelectedCategory] = useState(categoryFilter);
  const [minRating, setMinRating] = useState(persisted.minRating);
  const [page, setPage] = useState(persisted.page);
  const [showFilters, setShowFilters] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await productAPI.getAll();
        const backendProducts = Array.isArray(response.data) ? response.data : [];
        setProducts(backendProducts.map(mapBackendProduct));
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load products');
        console.error('Failed to fetch products:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    setSelectedCategory(categoryFilter);
  }, [categoryFilter]);

  const persistState = useCallback(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveProductsState({
        priceRange,
        minRating,
        search: searchQuery,
        category: categoryFilter,
        filter: filterType,
        page,
      });
      saveTimeoutRef.current = null;
    }, SAVE_DEBOUNCE_MS);
  }, [priceRange, minRating, searchQuery, categoryFilter, filterType, page]);

  useEffect(() => {
    persistState();
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [persistState]);

  const setCategory = useCallback(
    (name: string) => {
      setSelectedCategory(name);
      setPage(1);
      const next = new URLSearchParams(searchParams);
      if (name) next.set('category', name);
      else next.delete('category');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const setFilterType = useCallback(
    (filter: string) => {
      setPage(1);
      const next = new URLSearchParams(searchParams);
      if (filter) next.set('filter', filter);
      else next.delete('filter');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const filtered = useMemo(() => {
    return products.filter(p => {
      if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (p.price < priceRange[0] || p.price > priceRange[1]) return false;
      if (p.rating < minRating) return false;
      if (filterType === 'sale' && !p.isOnSale) return false;
      if (filterType === 'new' && !p.isNewArrival) return false;
      if (filterType === 'featured' && !p.isFeatured) return false;
      return true;
    });
  }, [products, searchQuery, selectedCategory, priceRange, minRating, filterType]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = useMemo(
    () => filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    [filtered, page]
  );

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const clearFilters = () => {
    setCategory('');
    setPriceRange([0, 10000]);
    setMinRating(0);
    setFilterType('');
    setPage(1);
  };

  const categoriesWithCounts = useMemo(() => {
    const categoryMap = new Map<string, number>();
    products.forEach(p => {
      if (p.category) {
        categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + 1);
      }
    });
    return Array.from(categoryMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-sm mb-3 text-foreground">Category</h3>
        <div className="space-y-2">
          <button onClick={() => setCategory('')} className={`block text-sm w-full text-left px-3 py-2 rounded-md transition-colors ${!selectedCategory ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted'}`}>
            All Categories ({products.length})
          </button>
          {categoriesWithCounts.map(c => (
            <button key={c.name} onClick={() => setCategory(c.name)} className={`block text-sm w-full text-left px-3 py-2 rounded-md transition-colors ${selectedCategory === c.name ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted'}`}>
              {c.name} ({c.count})
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-sm mb-3 text-foreground">Price Range</h3>
        <div className="flex gap-2 items-center">
          <input type="number" value={priceRange[0]} onChange={e => setPriceRange([+e.target.value, priceRange[1]])} className="w-20 border border-input rounded-md px-2 py-1 text-sm bg-background text-foreground" placeholder="Min" />
          <span className="text-muted-foreground">–</span>
          <input type="number" value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], +e.target.value])} className="w-20 border border-input rounded-md px-2 py-1 text-sm bg-background text-foreground" placeholder="Max" />
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-sm mb-3 text-foreground">Labels</h3>
        <div className="space-y-1">
          {[
            { value: '', label: 'All Products' },
            { value: 'sale', label: 'Sale' },
            { value: 'new', label: 'New Arrivals' },
            { value: 'featured', label: 'Featured' },
          ].map(f => (
            <button key={f.value || 'all'} onClick={() => setFilterType(f.value)} className={`block text-sm w-full text-left px-3 py-2 rounded-md transition-colors ${filterType === f.value ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-sm mb-3 text-foreground">Minimum Rating</h3>
        <div className="flex gap-2">
          {[0, 3, 4, 4.5].map(r => (
            <button key={r} onClick={() => setMinRating(r)} className={`px-3 py-1 text-xs rounded-full border transition-colors ${minRating === r ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary'}`}>
              {r === 0 ? 'All' : `${r}+★`}
            </button>
          ))}
        </div>
      </div>
      <button onClick={clearFilters} className="text-sm text-accent hover:underline">Clear all filters</button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {filterType === 'sale' ? 'Sale Items' : filterType === 'new' ? 'New Arrivals' : filterType === 'featured' ? 'Featured Products' : searchQuery ? `Results for "${searchQuery}"` : 'All Products'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} products found</p>
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="md:hidden flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm text-foreground">
          <SlidersHorizontal size={16} /> Filters
        </button>
      </div>

      <div className="flex gap-8">
        {/* Desktop Filters */}
        <aside className="hidden md:block w-60 shrink-0">
          <FilterPanel />
        </aside>

        {/* Mobile Filters */}
        {showFilters && (
          <div className="fixed inset-0 z-50 bg-foreground/50 md:hidden" onClick={() => setShowFilters(false)}>
            <div className="absolute right-0 top-0 h-full w-72 bg-card p-6 animate-slide-in-right overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-semibold text-foreground">Filters</h2>
                <button onClick={() => setShowFilters(false)}><X size={20} className="text-foreground" /></button>
              </div>
              <FilterPanel />
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={32} className="animate-spin text-primary" />
              <span className="ml-3 text-muted-foreground">Loading products...</span>
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">⚠️</p>
              <h3 className="font-display text-xl font-bold text-foreground mb-2">Failed to load products</h3>
              <p className="text-muted-foreground text-sm">{error}</p>
            </div>
          ) : filtered.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {paginated.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    type="button"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="p-2 rounded-lg border border-border text-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <span className="text-sm text-muted-foreground px-2">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="p-2 rounded-lg border border-border text-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted"
                    aria-label="Next page"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🔍</p>
              <h3 className="font-display text-xl font-bold text-foreground mb-2">No products found</h3>
              <p className="text-muted-foreground text-sm">Try adjusting your filters or search query.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
