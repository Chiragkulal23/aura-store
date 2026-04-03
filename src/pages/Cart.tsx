import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const Cart = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems, isHydrated } = useCart();

  if (!isHydrated) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-fade-in">
        <p className="text-muted-foreground">Loading cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="text-6xl mb-6">🛒</div>
        <h2 className="text-2xl font-display font-bold text-foreground mb-2">Your Cart is Empty</h2>
        <p className="text-muted-foreground mb-6">Looks like you haven't added anything yet.</p>
        <Link to="/products" className="btn-gold inline-flex items-center gap-2">
          <ShoppingBag size={18} /> Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Shopping Cart ({totalItems} items)</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={item.product.id} className="flex gap-4 bg-card border border-border rounded-lg p-4">
              <Link to={`/product/${item.product.id}`} className="w-24 h-24 rounded-lg overflow-hidden shrink-0">
                <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.product.id}`} className="font-medium text-card-foreground hover:text-primary transition-colors line-clamp-1">{item.product.name}</Link>
                <p className="text-sm text-muted-foreground mt-1">{item.product.category}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-border rounded-md">
                    <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="p-1.5 hover:bg-muted"><Minus size={14} /></button>
                    <span className="px-3 text-sm font-medium text-foreground">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-1.5 hover:bg-muted"><Plus size={14} /></button>
                  </div>
                  <span className="font-bold text-foreground">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                </div>
              </div>
              <button onClick={() => removeFromCart(item.product.id)} className="text-muted-foreground hover:text-badge-sale transition-colors self-start">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        <div className="bg-card border border-border rounded-lg p-6 h-fit sticky top-20">
          <h3 className="font-display font-bold text-foreground text-lg mb-4">Order Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>₹{totalPrice.toLocaleString()}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span className="text-badge-new">Free</span></div>
            <div className="border-t border-border pt-3 flex justify-between font-bold text-foreground text-base">
              <span>Total</span><span>₹{totalPrice.toLocaleString()}</span>
            </div>
          </div>
          <Link to="/checkout" className="btn-gold w-full mt-6 flex items-center justify-center gap-2 text-sm">
            Proceed to Checkout <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
