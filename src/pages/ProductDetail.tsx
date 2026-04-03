import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, Minus, Plus, ChevronRight, Truck, Shield, RefreshCw, Loader2 } from 'lucide-react';
import { productAPI } from '@/api/config';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/types';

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

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        const response = await productAPI.getById(id);
        const mapped = mapBackendProduct(response.data);
        setProduct(mapped);

        const allProductsResponse = await productAPI.getAll();
        const allProducts = Array.isArray(allProductsResponse.data) ? allProductsResponse.data : [];
        const mappedAll = allProducts.map(mapBackendProduct);
        const relatedProducts = mappedAll
          .filter(p => p.category === mapped.category && p.id !== mapped.id)
          .slice(0, 4);
        setRelated(relatedProducts);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load product');
        console.error('Failed to fetch product:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Loader2 size={32} className="animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-display font-bold text-foreground mb-2">Product not found</h2>
        <p className="text-muted-foreground mb-4">{error || 'The product you are looking for does not exist.'}</p>
        <Link to="/products" className="text-primary hover:underline">← Back to shop</Link>
      </div>
    );
  }

  const discount = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight size={14} />
        <Link to="/products" className="hover:text-primary">Shop</Link>
        <ChevronRight size={14} />
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8 mb-16">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square rounded-xl overflow-hidden bg-muted">
            <img src={product.images[selectedImage]} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)} className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${i === selectedImage ? 'border-primary' : 'border-border'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">{product.name}</h1>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1">
              {Array(5).fill(null).map((_, i) => (
                <Star key={i} size={16} className={i < Math.floor(product.rating) ? 'fill-primary text-primary' : 'text-muted-foreground'} />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-foreground">₹{product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <>
                <span className="text-lg text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
                <span className="text-sm font-bold text-badge-sale bg-badge-sale/10 px-2 py-1 rounded">{discount}% OFF</span>
              </>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed mb-6">{product.description}</p>

          <div className="mb-6">
            <span className={`text-sm font-medium ${product.stock > 0 ? 'text-badge-new' : 'text-badge-sale'}`}>
              {product.stock > 0 ? `✓ In Stock (${product.stock} left)` : '✗ Out of Stock'}
            </span>
          </div>

          {product.stock > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-border rounded-lg">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-3 hover:bg-muted transition-colors"><Minus size={16} /></button>
                <span className="px-4 font-semibold text-foreground">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="p-3 hover:bg-muted transition-colors"><Plus size={16} /></button>
              </div>
              <button onClick={() => addToCart(product, quantity)} className="btn-gold flex-1 flex items-center justify-center gap-2">
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          )}

          <div className="border-t border-border pt-6 space-y-3">
            {[
              { icon: Truck, text: 'Free shipping on orders above ₹999' },
              { icon: Shield, text: 'Secure checkout with encrypted payment' },
              { icon: RefreshCw, text: '7-day easy return & exchange' },
            ].map(f => (
              <div key={f.text} className="flex items-center gap-3 text-sm text-muted-foreground">
                <f.icon size={16} className="text-primary" /> {f.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-display font-bold text-foreground mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
