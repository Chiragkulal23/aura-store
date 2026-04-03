import { useEffect, useState } from 'react';
import { adminAPI } from '@/api/config';
import { toast } from '@/hooks/use-toast';
import { getSocket, joinAdminRoom } from '@/lib/socket';
import { MapPin, Phone, Package, CreditCard, Calendar } from 'lucide-react';

type OrderProduct = {
  name: string;
  quantity: number;
  price: number;
};

type AdminOrder = {
  _id: string;
  orderId: string;
  userId: string;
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

const AdminOrders = () => {
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const statusColor = (s: string) => {
    if (s?.toLowerCase() === 'delivered') return 'bg-badge-new/10 text-badge-new';
    if (s?.toLowerCase() === 'shipped') return 'bg-primary/10 text-primary';
    return 'bg-muted text-muted-foreground';
  };

  useEffect(() => {
    adminAPI
      .getOrders()
      .then((res) => setOrders(res.data))
      .catch(() =>
        toast({ title: 'Failed to load orders', description: 'Please try again.' })
      );

    const socket = getSocket();
    joinAdminRoom();

    const onNewOrder = (order: AdminOrder) => {
      setOrders((prev) => [order, ...prev]);
      toast({ title: 'New Order', description: `${order.orderId} received` });
    };
    const onOrderUpdated = (order: AdminOrder) => {
      setOrders((prev) => prev.map((o) => (o._id === order._id ? order : o)));
    };

    socket.on('newOrder', onNewOrder);
    socket.on('orderUpdated', onOrderUpdated);
    return () => {
      socket.off('newOrder', onNewOrder);
      socket.off('orderUpdated', onOrderUpdated);
    };
  }, []);

  const updateStatus = (id: string, status: string) => {
    adminAPI
      .updateOrderStatus(id, status)
      .then((res) => {
        const order = res.data;
        setOrders((prev) => prev.map((o) => (o._id === order._id ? order : o)));
        toast({
          title: 'Status Updated',
          description: `Order ${order.orderId} marked as ${status}.`,
        });
      })
      .catch(() =>
        toast({ title: 'Failed to update', description: 'Please try again.' })
      );
  };

  const statusOptions = ['Pending', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'] as const;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Order Management</h1>
      {orders.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Package size={48} className="mx-auto mb-4 opacity-50" />
          <p>No orders yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="bg-card border border-border rounded-xl p-6">
              {/* Order Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground text-lg mb-1">
                    Order ID: {order.orderId || order._id}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-3 py-1.5 rounded-full capitalize font-medium ${statusColor(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                  <span className="font-bold text-foreground text-lg">
                    ₹{(order.totalAmount || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <Package size={12} />
                    Customer Information
                  </p>
                  <p className="text-sm font-medium text-foreground">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <Phone size={12} />
                    {order.phone}
                  </p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <MapPin size={12} />
                    Delivery Address
                  </p>
                  <p className="text-xs text-foreground">{order.address}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.city}, {order.state} - {order.pincode}
                  </p>
                </div>
              </div>

              {/* Ordered Items */}
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">
                  Ordered Items ({order.products?.length || 0})
                </p>
                <div className="flex flex-wrap gap-2">
                  {order.products?.map((item: OrderProduct, idx: number) => (
                    <div key={`${order._id}-${idx}`} className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 text-sm">
                      <span className="text-foreground font-medium">{item.name}</span>
                      <span className="text-muted-foreground">× {item.quantity}</span>
                      <span className="text-foreground">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Info */}
              <div className="flex items-center justify-between mb-4 p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} className="text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Payment Method:</span>
                    <span className="text-xs font-medium text-foreground">
                      {order.paymentMethod || 'Cash on Delivery'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Payment Status:</span>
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
              </div>

              {/* Status Update Buttons */}
              <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                {statusOptions.map(s => (
                  <button
                    key={s}
                    onClick={() => {
                      updateStatus(order._id, s);
                    }}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-colors capitalize ${
                      order.orderStatus === s
                        ? 'border-primary bg-primary/10 text-primary font-medium'
                        : 'border-border text-muted-foreground hover:border-primary hover:text-foreground'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
