import { useEffect, useMemo, useState } from 'react';
import { Package, ShoppingCart, Users, TrendingUp } from 'lucide-react';
import { productAPI, adminAPI } from '@/api/config';
import type { Product } from '@/types';
import { toast } from '@/hooks/use-toast';
import { getSocket, joinAdminRoom } from '@/lib/socket';

type OrderProduct = {
  name: string;
  quantity: number;
  price: number;
};

type AdminOrder = {
  _id: string;
  orderId: string;
  userId: string;
  products: OrderProduct[];
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
};

const AdminDashboard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    productAPI
      .getAll()
      .then((res) => setProducts(res.data.map((p: any) => ({
        id: String(p._id ?? p.id),
        name: p.name ?? '',
        price: p.price ?? 0,
        description: p.description ?? '',
        images: p.imageUrl ? [p.imageUrl] : [],
        category: p.category ?? '',
        rating: p.rating ?? 0,
        reviewCount: p.reviewCount ?? 0,
        stock: p.stock ?? 0,
      } as Product))))
      .catch(() => {
        toast({ title: 'Failed to load products', description: 'Please try again.' });
      });

    adminAPI
      .getOrders()
      .then((res) => setOrders(res.data))
      .catch(() => {
        toast({ title: 'Failed to load orders', description: 'Please try again.' });
      });
  }, []);

  useEffect(() => {
    const socket = getSocket();
    joinAdminRoom();

    const onNewOrder = (order: AdminOrder) => {
      setOrders((prev) => {
        const exists = prev.some((o) => o._id === order._id);
        if (exists) {
          return prev.map((o) => (o._id === order._id ? order : o));
        }
        return [order, ...prev];
      });
      setHighlightedIds((prev) => {
        const next = new Set(prev);
        next.add(order._id);
        setTimeout(() => {
          setHighlightedIds((current) => {
            const copy = new Set(current);
            copy.delete(order._id);
            return copy;
          });
        }, 2500);
        return next;
      });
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

  const { totalProducts, totalOrders, totalCustomers, revenue } = useMemo(() => {
    const totalProducts = products.length;
    const totalOrders = orders.length;
    const customerIds = new Set(orders.map((o) => o.userId));
    const totalCustomers = customerIds.size;
    const revenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    return { totalProducts, totalOrders, totalCustomers, revenue };
  }, [products.length, orders]);

  const statusBadgeClass = (status: string) => {
    const s = status?.toLowerCase();
    if (s === 'delivered') return 'bg-badge-new/10 text-badge-new';
    if (s === 'shipped' || s === 'out for delivery') return 'bg-primary/10 text-primary';
    return 'bg-muted text-muted-foreground';
  };

  const stats = [
    { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-primary' },
    { label: 'Total Orders', value: totalOrders, icon: ShoppingCart, color: 'text-badge-new' },
    { label: 'Total Customers', value: totalCustomers, icon: Users, color: 'text-accent' },
    { label: 'Revenue', value: `₹${revenue.toLocaleString()}`, icon: TrendingUp, color: 'text-gold-dark' },
  ];

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-card/80 backdrop-blur-md border border-border rounded-2xl p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between mb-3">
              <s.icon size={24} className={s.color} />
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card/80 backdrop-blur-md border border-border rounded-2xl p-6 shadow-sm">
        <h2 className="font-semibold text-foreground mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-3 px-2">Order ID</th>
                <th className="text-left py-3 px-2">Date</th>
                <th className="text-left py-3 px-2">Items</th>
                <th className="text-left py-3 px-2">Total</th>
                <th className="text-left py-3 px-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const isNew = highlightedIds.has(o._id);
                  return (
                    <tr
                      key={o._id}
                      className={`border-b border-border/50 transition-colors ${
                        isNew ? 'bg-primary/5 animate-pulse' : 'hover:bg-muted/40'
                      }`}
                    >
                      <td className="py-3 px-2 font-medium text-foreground">{o.orderId || o._id}</td>
                      <td className="py-3 px-2 text-muted-foreground">
                        {new Date(o.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-2 text-muted-foreground">{o.products?.length ?? 0}</td>
                      <td className="py-3 px-2 font-medium text-foreground">
                        ₹{(o.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`text-xs px-2 py-1 rounded-full capitalize ${statusBadgeClass(
                            o.orderStatus
                          )}`}
                        >
                          {o.orderStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
