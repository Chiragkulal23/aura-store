import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { orderAPI } from '@/api/config';
import { useAuth } from '@/context/AuthContext';
import { CheckCircle, Package, MapPin, Phone, Calendar } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

type OrderProduct = {
  name: string;
  quantity: number;
  price: number;
};

type Order = {
  _id: string;
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  products: OrderProduct[];
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

const OrderConfirmation = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!id) {
      navigate('/profile');
      return;
    }

    // Fetch order details
    orderAPI
      .getUserOrders()
      .then((res) => {
        const foundOrder = res.data.find((o: Order) => o._id === id);
        if (foundOrder) {
          setOrder(foundOrder);
        } else {
          toast({
            title: 'Order not found',
            description: 'Could not find the order details.',
            variant: 'destructive',
          });
          navigate('/profile');
        }
      })
      .catch(() => {
        toast({
          title: 'Error',
          description: 'Failed to load order details.',
          variant: 'destructive',
        });
        navigate('/profile');
      })
      .finally(() => setLoading(false));
  }, [id, isAuthenticated, navigate]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-fade-in">
        <p className="text-muted-foreground">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const statusColor = (s: string) => {
    if (s?.toLowerCase() === 'delivered') return 'text-badge-new bg-badge-new/10';
    if (s?.toLowerCase() === 'shipped') return 'text-primary bg-primary/10';
    return 'text-muted-foreground bg-muted';
  };

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-badge-new/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={40} className="text-badge-new" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground">Your order has been placed successfully</p>
        </div>

        {/* Order Details Card */}
        <div className="bg-card border border-border rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-display font-bold text-foreground mb-1">Order ID</h2>
              <p className="text-sm text-muted-foreground">{order.orderId}</p>
            </div>
            <span className={`text-xs px-3 py-1.5 rounded-full capitalize font-medium ${statusColor(order.orderStatus)}`}>
              {order.orderStatus}
            </span>
          </div>

          {/* Order Items */}
          <div className="mb-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Package size={18} className="text-primary" />
              Order Items
            </h3>
            <div className="space-y-2">
              {order.products.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">Quantity: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-medium text-foreground">₹{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="mb-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <MapPin size={18} className="text-primary" />
              Delivery Address
            </h3>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-foreground font-medium">{order.customerName}</p>
              <p className="text-sm text-muted-foreground">{order.address}</p>
              <p className="text-sm text-muted-foreground">
                {order.city}, {order.state} - {order.pincode}
              </p>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <Phone size={14} />
                {order.phone}
              </p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Payment Method</span>
              <span className="text-sm font-medium text-foreground">{order.paymentMethod}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Payment Status</span>
              <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                order.paymentStatus === 'Paid' 
                  ? 'bg-badge-new/10 text-badge-new' 
                  : 'bg-muted text-muted-foreground'
              }`}>
                {order.paymentStatus}
              </span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar size={14} />
                Order Date
              </span>
              <span className="text-sm font-medium text-foreground">
                {new Date(order.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-border mt-4">
              <span className="text-lg font-display font-bold text-foreground">Total Amount</span>
              <span className="text-2xl font-display font-bold text-foreground">₹{order.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Link
            to="/profile"
            className="flex-1 btn-gold text-center"
          >
            View Order History
          </Link>
          <Link
            to="/products"
            className="flex-1 border border-border rounded-lg px-4 py-3 text-sm font-medium text-foreground hover:bg-muted text-center transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
