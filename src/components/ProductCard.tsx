import { Link } from 'react-router-dom';
import type { Product } from '@/types';
import { Star, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const ProductCard = ({ product }: { product: Product }) => {
  const { addToCart } = useCart();
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="group bg-card rounded-lg overflow-hidden border border-border product-card-hover">
      <Link to={`/product/${product.id}`} className="block relative aspect-[3/4] overflow-hidden">
        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1">
          {product.isOnSale && (
            <span className="bg-badge-sale text-accent-foreground text-xs font-bold px-2 py-1 rounded">SALE</span>
          )}
          {product.isNewArrival && (
            <span className="bg-badge-new text-accent-foreground text-xs font-bold px-2 py-1 rounded">NEW</span>
          )}
          {product.isFeatured && (
            <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded">FEATURED</span>
          )}
          {product.stock === 0 && (
            <span className="bg-badge-sold text-accent-foreground text-xs font-bold px-2 py-1 rounded">SOLD OUT</span>
          )}
        </div>
      </Link>
      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-medium text-card-foreground text-sm mb-1 line-clamp-1 hover:text-primary transition-colors">{product.name}</h3>
        </Link>
        <div className="flex items-center gap-1 mb-2">
          {Array(5).fill(null).map((_, i) => (
            <Star key={i} size={12} className={i < Math.floor(product.rating) ? 'fill-primary text-primary' : 'text-muted-foreground'} />
          ))}
          <span className="text-xs text-muted-foreground ml-1">({product.reviewCount})</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-card-foreground">₹{product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <>
                <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
                <span className="text-xs font-semibold text-badge-sale">{discount}% off</span>
              </>
            )}
          </div>
          {product.stock > 0 && (
            <button
              onClick={(e) => { e.preventDefault(); addToCart(product); }}
              className="p-2 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <ShoppingCart size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
