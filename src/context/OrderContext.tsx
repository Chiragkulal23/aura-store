import React, { createContext, useCallback, useContext, useState } from 'react';
import type { CartItem, Order, Address } from '@/types';
import { mockOrders } from '@/data/mockData';

interface OrderContextType {
  orders: Order[];
  addOrder: (params: { userId: string; items: CartItem[]; total: number; address: Address }) => Order;
  updateStatus: (id: string, status: Order['status']) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

function generateOrderId() {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const suffix = now.getTime().toString().slice(-3);
  return `ORD${date}${suffix}`;
}

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>(mockOrders);

  const addOrder = useCallback(
    ({ userId, items, total, address }: { userId: string; items: CartItem[]; total: number; address: Address }) => {
      const order: Order = {
        id: generateOrderId(),
        userId,
        items,
        total,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
        address,
      };
      setOrders((prev) => [order, ...prev]);
      return order;
    },
    []
  );

  const updateStatus = useCallback((id: string, status: Order['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);

  return (
    <OrderContext.Provider value={{ orders, addOrder, updateStatus }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders must be used within OrderProvider');
  return ctx;
};

