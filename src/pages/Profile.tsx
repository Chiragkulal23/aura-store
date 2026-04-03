import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { orderAPI } from '@/api/config';
import { User, MapPin, Package, Phone, Calendar, CreditCard } from 'lucide-react';
import { getSocket, joinUserRoom } from '@/lib/socket';
import { loadAddress, saveAddress, clearAddress } from '@/lib/addressStorage';
import AddressForm, { emptyAddress } from '@/components/AddressForm';
import { toast } from '@/hooks/use-toast';

type OrderProduct = {
  name: string;
  quantity: number;
  price: number;
};
type UserOrder = {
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
  userId: string;
};

const Profile = () => {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [address, setAddress] = useState<ReturnType<typeof loadAddress>>(() => loadAddress());

  const statusColor = (s: string) => {
    if (s?.toLowerCase() === 'delivered') return 'text-badge-new bg-badge-new/10';
    if (s?.toLowerCase() === 'shipped') return 'text-primary bg-primary/10';
    return 'text-muted-foreground bg-muted';
  };

  useEffect(() => {
    orderAPI
      .getUserOrders()
      .then((res) => setOrders(res.data))
      .catch(() => {});

    const socket = getSocket();
    if (user?.id) {
      joinUserRoom(user.id);
    }
    const onOrderUpdated = (order: UserOrder) => {
      if (order.userId === user?.id || order.userId?.toString() === user?.id) {
        setOrders((prev) => {
          const existing = prev.find((o) => o._id === order._id);
          if (existing) {
            return prev.map((o) => (o._id === order._id ? order : o));
          }
          return prev;
        });
      }
    };
    const onNewOrder = (order: UserOrder) => {
      if (order.userId === user?.id || order.userId?.toString() === user?.id) {
        setOrders((prev) => {
          const exists = prev.some((o) => o._id === order._id);
          if (!exists) {
            return [order, ...prev];
          }
          return prev;
        });
      }
    };
    socket.on('orderUpdated', onOrderUpdated);
    socket.on('newOrder', onNewOrder);
    return () => {
      socket.off('orderUpdated', onOrderUpdated);
      socket.off('newOrder', onNewOrder);
    };
  }, [user?.id]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">My Account</h1>
      <div className="grid md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="bg-card border border-border rounded-xl p-6 text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <User size={32} className="text-primary" />
          </div>
          <h2 className="font-display font-bold text-foreground text-lg">{user?.name}</h2>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <span className="inline-block mt-2 text-xs bg-primary/10 text-primary px-3 py-1 rounded-full capitalize">{user?.role}</span>
        </div>

        <div className="md:col-span-2 space-y-6">
          {/* Delivery address */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={18} className="text-primary" />
              <h3 className="font-semibold text-foreground">Delivery Address</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Your address is saved locally and will auto-fill at checkout. Edit and click Save to update.
            </p>
            <AddressForm
              value={address}
              onChange={setAddress}
              showSaveButton
              showClearButton
              onSave={() => {
                saveAddress(address);
                toast({ title: 'Address saved', description: 'Your delivery address has been saved and will be used at checkout.' });
              }}
              onClear={() => {
                clearAddress();
                setAddress(emptyAddress);
                toast({ title: 'Address cleared', description: 'You can enter a new address and save it.' });
              }}
            />
          </div>

          {/* Orders */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Package size={18} className="text-primary" />
              <h3 className="font-semibold text-foreground">Order History</h3>
            </div>
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Package size={48} className="mx-auto mb-4 opacity-50" />
                  <p>No orders yet</p>
                  <Link to="/products" className="text-primary hover:underline mt-2 inline-block">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order._id} className="border border-border rounded-lg p-4 bg-muted/50">
                    {/* Order Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="font-bold text-foreground text-sm mb-1">
                          Order ID: {order.orderId || order._id}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar size={12} />
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground text-lg mb-1">
                          ₹{(order.totalAmount || 0).toLocaleString()}
                        </p>
                        <span
                          className={`text-xs px-2 py-1 rounded-full capitalize font-medium ${statusColor(order.orderStatus)}`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                    </div>

                    {/* Products */}
                    <div className="mb-4">
                      <p className="text-xs text-muted-foreground mb-2">
                        {order.products.length} item(s)
                      </p>
                      <div className="space-y-1">
                        {order.products.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-sm">
                            <span className="text-foreground">
                              {item.name} × {item.quantity}
                            </span>
                            <span className="text-muted-foreground">
                              ₹{(item.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Delivery Address */}
                    <div className="mb-4 p-3 bg-background rounded-lg border border-border">
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <MapPin size={12} />
                        Delivery Address
                      </p>
                      <p className="text-sm text-foreground font-medium">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground">{order.address}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.city}, {order.state} - {order.pincode}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Phone size={12} />
                        {order.phone}
                      </p>
                    </div>

                    {/* Payment Info */}
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <div className="flex items-center gap-2">
                        <CreditCard size={14} className="text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {order.paymentMethod || 'Cash on Delivery'}
                        </span>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full capitalize ${
                          order.paymentStatus === 'Paid'
                            ? 'bg-badge-new/10 text-badge-new'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {order.paymentStatus || 'Pending'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
