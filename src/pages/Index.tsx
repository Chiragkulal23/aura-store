import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Truck, Shield, RefreshCw, HeadphonesIcon, Loader2 } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { productAPI } from '@/api/config';
import type { Product } from '@/types';
import heroBanner from '@/assets/hero-banner.jpg';
import heroBanner2 from '@/assets/hero-banner-2.jpg';

const banners = [heroBanner, heroBanner2];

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

const Index = () => {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const response = await productAPI.getAll();
        const backendProducts = Array.isArray(response.data) ? response.data : [];
        setProducts(backendProducts.map(mapBackendProduct));
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const featuredProducts = useMemo(() => {
    return products.filter(p => p.isFeatured).slice(0, 4);
  }, [products]);

  const newArrivals = useMemo(() => {
    return [...products]
      .filter(p => p.isNewArrival)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 4);
  }, [products]);

  const saleProducts = useMemo(() => {
    return products.filter(p => p.isOnSale).slice(0, 4);
  }, [products]);

  const categoriesWithCounts = useMemo(() => {
    const categoryMap = new Map<string, { name: string; count: number; image: string }>();
    products.forEach(p => {
      if (p.category && p.images.length > 0) {
        const existing = categoryMap.get(p.category);
        if (!existing) {
          categoryMap.set(p.category, {
            name: p.category,
            count: 1,
            image: p.images[0],
          });
        } else {
          existing.count++;
        }
      }
    });
    return Array.from(categoryMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  return (
    <div className="animate-fade-in">
      {/* Hero Banner */}
      <section className="relative h-[50vh] md:h-[70vh] overflow-hidden">
        <img src={banners[currentBanner]} alt="Hero banner" className="w-full h-full object-cover transition-opacity duration-700" />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/60 to-transparent flex items-center">
          <div className="container mx-auto px-4">
            <div className="max-w-lg">
              <p className="text-primary font-medium mb-2 tracking-widest text-sm uppercase">New Collection 2025</p>
              <h1 className="text-4xl md:text-6xl font-display font-bold text-background mb-4 leading-tight">
                Your Everyday<br /><span className="text-primary">Traditional</span><br />Look Is Here
              </h1>
              <Link to="/products" className="btn-gold inline-flex items-center gap-2 text-sm">
                Shop Now <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
        <button onClick={() => setCurrentBanner(p => (p - 1 + banners.length) % banners.length)} className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/30 backdrop-blur-sm p-2 rounded-full text-background hover:bg-background/50 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <button onClick={() => setCurrentBanner(p => (p + 1) % banners.length)} className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/30 backdrop-blur-sm p-2 rounded-full text-background hover:bg-background/50 transition-colors">
          <ChevronRight size={24} />
        </button>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, i) => (
            <button key={i} onClick={() => setCurrentBanner(i)} className={`w-3 h-3 rounded-full transition-colors ${i === currentBanner ? 'bg-primary' : 'bg-background/50'}`} />
          ))}
        </div>
      </section>

      {/* Features Strip */}
      <section className="bg-secondary py-6 border-y border-border">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Truck, label: 'Free Shipping', sub: 'On orders above ₹999' },
            { icon: Shield, label: 'Secure Payment', sub: '100% secure checkout' },
            { icon: RefreshCw, label: 'Easy Returns', sub: '7-day return policy' },
            { icon: HeadphonesIcon, label: '24/7 Support', sub: 'Dedicated support' },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-3">
              <f.icon size={28} className="text-primary shrink-0" />
              <div>
                <p className="font-semibold text-sm text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">Shop by Category</h2>
          <Link to="/products" className="text-primary text-sm font-medium hover:underline">View All →</Link>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={32} className="animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading categories...</span>
          </div>
        ) : categoriesWithCounts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categoriesWithCounts.map(cat => (
              <Link key={cat.name} to={`/products?category=${encodeURIComponent(cat.name)}`} className="group relative rounded-xl overflow-hidden aspect-square">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent flex items-end p-4">
                  <div>
                    <p className="text-background font-semibold text-sm">{cat.name}</p>
                    <p className="text-background/70 text-xs">{cat.count} {cat.count === 1 ? 'item' : 'items'}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-12">No categories available yet.</p>
        )}
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">Featured Products</h2>
          <Link to="/products?filter=featured" className="text-primary text-sm font-medium hover:underline">View All →</Link>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={32} className="animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading products...</span>
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-12">No featured products available yet.</p>
        )}
      </section>

      {/* On Sale */}
      {saleProducts.length > 0 && (
        <section className="bg-muted/30 py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">On Sale</h2>
              <Link to="/products?filter=sale" className="text-primary text-sm font-medium hover:underline">View All →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {saleProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section className="bg-secondary py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">New Arrivals</h2>
            <Link to="/products?filter=new" className="text-primary text-sm font-medium hover:underline">View All →</Link>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={32} className="animate-spin text-primary" />
              <span className="ml-3 text-muted-foreground">Loading products...</span>
            </div>
          ) : newArrivals.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {newArrivals.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">No new arrivals available yet.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Index;
