import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import type { CartItem, Product } from '@/types';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { cartAPI } from '@/api/config';

const CART_STORAGE_KEY = 'aura_cart';

function loadCartFromStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data?.items) ? data.items : [];
  } catch {
    return [];
  }
}

function saveCartToStorage(items: CartItem[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ items, updatedAt: Date.now() }));
  } catch {
    // ignore
  }
}

function mapApiCartToItems(cart: { items?: Array<{ productId: any; quantity: number }> }): CartItem[] {
  if (!cart?.items?.length) return [];
  return cart.items.map((item) => {
    const p = item.productId;
    if (!p) return null;
    const product: Product = {
      id: String(p._id ?? p.id),
      name: p.name ?? '',
      price: p.price ?? 0,
      description: p.description ?? '',
      images: p.imageUrl ? [p.imageUrl] : p.images ?? [],
      category: p.category ?? '',
      rating: p.rating ?? 0,
      reviewCount: p.reviewCount ?? 0,
      stock: p.stock ?? 0,
      badge: p.badge,
      originalPrice: p.originalPrice,
    };
    return { product, quantity: item.quantity };
  }).filter(Boolean) as CartItem[];
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isHydrated: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => loadCartFromStorage());
  const [isHydrated, setIsHydrated] = useState(false);
  const prevUserRef = useRef<string | null>(null);
  const loggedInItemsRef = useRef<CartItem[]>([]);

  const persistToStorage = useCallback((nextItems: CartItem[]) => {
    saveCartToStorage(nextItems);
  }, []);

  const fetchAndSetCart = useCallback(async () => {
    if (!isAuthenticated || !user) return;
    try {
      const res = await cartAPI.get();
      const data = res.data;
      const list = mapApiCartToItems(data);
      setItems(list);
    } catch {
      setItems(loadCartFromStorage());
    }
  }, [isAuthenticated, user]);

  const mergeGuestCartAndSync = useCallback(async () => {
    const guestItems = loadCartFromStorage();
    if (guestItems.length === 0) {
      await fetchAndSetCart();
      return;
    }
    try {
      for (const { product, quantity } of guestItems) {
        try {
          await cartAPI.add({ productId: product.id, quantity });
        } catch {
          // skip if product not in DB (e.g. mock id)
        }
      }
      localStorage.removeItem(CART_STORAGE_KEY);
      await fetchAndSetCart();
    } catch {
      await fetchAndSetCart();
    }
  }, [fetchAndSetCart]);

  useEffect(() => {
    if (!isHydrated) {
      setItems(loadCartFromStorage());
      setIsHydrated(true);
    }
  }, [isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    const userId = user?.id ?? null;
    if (isAuthenticated && user) {
      loggedInItemsRef.current = items;
      if (prevUserRef.current !== user.id) {
        prevUserRef.current = user.id;
        mergeGuestCartAndSync();
      } else {
        fetchAndSetCart();
      }
    } else {
      if (prevUserRef.current !== null && loggedInItemsRef.current.length > 0) {
        saveCartToStorage(loggedInItemsRef.current);
      }
      prevUserRef.current = null;
      setItems(loadCartFromStorage());
    }
  }, [isAuthenticated, user?.id, isHydrated, mergeGuestCartAndSync, fetchAndSetCart]);

  useEffect(() => {
    if (!isHydrated) return;
    if (isAuthenticated) {
      loggedInItemsRef.current = items;
    } else {
      persistToStorage(items);
    }
  }, [items, isAuthenticated, isHydrated, persistToStorage]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      if (isAuthenticated && user) {
        try {
          await cartAPI.add({ productId: product.id, quantity });
          await fetchAndSetCart();
          toast({ title: 'Added to cart', description: `${product.name} has been added to your cart.` });
        } catch {
          setItems((prev) => {
            const existing = prev.find((i) => i.product.id === product.id);
            const next = existing
              ? prev.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i))
              : [...prev, { product, quantity }];
            persistToStorage(next);
            return next;
          });
          toast({ title: 'Added to cart', description: `${product.name} has been added to your cart.` });
        }
        return;
      }
      setItems((prev) => {
        const existing = prev.find((i) => i.product.id === product.id);
        const next = existing
          ? prev.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i))
          : [...prev, { product, quantity }];
        persistToStorage(next);
        return next;
      });
      toast({ title: 'Added to cart', description: `${product.name} has been added to your cart.` });
    },
    [isAuthenticated, user, fetchAndSetCart, persistToStorage]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (isAuthenticated && user) {
        try {
          await cartAPI.remove(productId);
          await fetchAndSetCart();
        } catch {
          setItems((prev) => {
            const next = prev.filter((i) => i.product.id !== productId);
            persistToStorage(next);
            return next;
          });
        }
        toast({ title: 'Removed from cart', description: 'Item has been removed.' });
        return;
      }
      setItems((prev) => {
        const next = prev.filter((i) => i.product.id !== productId);
        persistToStorage(next);
        return next;
      });
      toast({ title: 'Removed from cart', description: 'Item has been removed.' });
    },
    [isAuthenticated, user, fetchAndSetCart, persistToStorage]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity < 1) return;
      if (isAuthenticated && user) {
        try {
          await cartAPI.remove(productId);
          await cartAPI.add({ productId, quantity });
          await fetchAndSetCart();
        } catch {
          setItems((prev) => {
            const next = prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i));
            persistToStorage(next);
            return next;
          });
        }
        return;
      }
      setItems((prev) => {
        const next = prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i));
        persistToStorage(next);
        return next;
      });
    },
    [isAuthenticated, user, fetchAndSetCart, persistToStorage]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem(CART_STORAGE_KEY);
    if (isAuthenticated && user) {
      items.forEach((i) => {
        cartAPI.remove(i.product.id).catch(() => {});
      });
    }
  }, [isAuthenticated, user, items]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isHydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
