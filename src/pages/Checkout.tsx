import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { orderAPI } from '@/api/config';
import { toast } from '@/hooks/use-toast';
import { loadAddress, saveAddress } from '@/lib/addressStorage';
import AddressForm from '@/components/AddressForm';

const Checkout = () => {
  const { items, totalPrice, clearCart, isHydrated } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => loadAddress());
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthenticated || !user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-fade-in">
        <h2 className="text-2xl font-display font-bold text-foreground mb-4">Please log in to checkout</h2>
        <Link to="/login" className="btn-gold inline-block">Login</Link>
      </div>
    );
  }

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
        <h2 className="text-2xl font-display font-bold text-foreground mb-4">Your cart is empty</h2>
        <Link to="/products" className="btn-gold inline-block">Shop Now</Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.fullName || !form.streetAddress || !form.city || !form.state || !form.pincode || !form.phone) {
      toast({
        title: 'Validation Error',
        description: 'Full name, phone, street address, city, state and pincode are required.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    const addressLine = form.landmark
      ? `${form.streetAddress}\nLandmark: ${form.landmark}`
      : form.streetAddress;
    try {
      const response = await orderAPI.create({
        customerName: form.fullName,
        phone: form.phone,
        address: addressLine,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          name: item.product.name,
          price: item.product.price,
        })),
      });

      saveAddress(form);
      clearCart();
      toast({
        title: 'Order Placed!',
        description: `Your order ${response.data.orderId} has been placed successfully.`,
      });

      navigate(`/order-confirmation/${response.data._id}`);
    } catch (error: any) {
      toast({
        title: 'Order Failed',
        description: error.response?.data?.message || 'Failed to place order. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Checkout</h1>
      <div className="grid lg:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="font-semibold text-foreground mb-2">Shipping Address</h3>
          <p className="text-sm text-muted-foreground mb-2">
            Your saved address is pre-filled. Edit if needed and use &quot;Save Address&quot; to keep it for next time.
          </p>
          <AddressForm
            value={form}
            onChange={setForm}
            showSaveButton
            showClearButton={false}
            onSave={() => {
              saveAddress(form);
              toast({ title: 'Address saved', description: 'Your delivery address has been saved for future orders.' });
            }}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-gold w-full mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Placing Order...' : `Place Order — ₹${totalPrice.toLocaleString()}`}
          </button>
        </form>

        <div className="bg-card border border-border rounded-lg p-6 h-fit">
          <h3 className="font-display font-bold text-foreground text-lg mb-4">Order Summary</h3>
          <div className="space-y-3">
            {items.map(item => (
              <div key={item.product.id} className="flex items-center gap-3 text-sm">
                <img src={item.product.images[0]} alt="" className="w-12 h-12 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-foreground line-clamp-1">{item.product.name}</p>
                  <p className="text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <span className="font-medium text-foreground">₹{(item.product.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border mt-4 pt-4 flex justify-between font-bold text-foreground">
            <span>Total</span><span>₹{totalPrice.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
