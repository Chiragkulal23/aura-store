import type { Product, Category, Order } from '@/types';

export const mockCategories: Category[] = [
  { id: '1', name: 'Kurtis', image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=300&h=300&fit=crop', count: 45 },
  { id: '2', name: 'Sarees', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&h=300&fit=crop', count: 32 },
  { id: '3', name: 'Lehengas', image: 'https://images.unsplash.com/photo-1594463750939-ebb28c3f7f75?w=300&h=300&fit=crop', count: 18 },
  { id: '4', name: 'Dresses', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300&h=300&fit=crop', count: 28 },
  { id: '5', name: 'Accessories', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=300&h=300&fit=crop', count: 56 },
  { id: '6', name: 'Footwear', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300&h=300&fit=crop', count: 22 },
];

export const mockProducts: Product[] = [
  {
    id: '1', name: 'Brick Red Coords Set', price: 1750, originalPrice: 2200,
    description: 'A stunning brick red coordinated set featuring intricate embroidery work. Perfect for festive occasions and casual outings alike. Made from premium cotton fabric with comfortable fit.',
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600', 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600'],
    category: 'Kurtis', rating: 4.5, reviewCount: 124, stock: 15, badge: 'sale',
  },
  {
    id: '2', name: 'Grey Yellow Cotton Set', price: 1780,
    description: 'Elegant grey and yellow cotton set with block print design. Lightweight and breathable fabric perfect for summer wear.',
    images: ['https://images.unsplash.com/photo-1594463750939-ebb28c3f7f75?w=600', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600'],
    category: 'Kurtis', rating: 4.2, reviewCount: 89, stock: 8, badge: 'new',
  },
  {
    id: '3', name: 'Emerald Silk Saree', price: 3500, originalPrice: 4200,
    description: 'Luxurious emerald green silk saree with golden border. Handwoven by skilled artisans. Comes with matching blouse piece.',
    images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600'],
    category: 'Sarees', rating: 4.8, reviewCount: 203, stock: 5, badge: 'sale',
  },
  {
    id: '4', name: 'Floral Maxi Dress', price: 1620,
    description: 'Beautiful floral print maxi dress in cotton fabric. Features a flattering A-line silhouette with comfortable elasticated waist.',
    images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600'],
    category: 'Dresses', rating: 4.0, reviewCount: 67, stock: 0, badge: 'sold',
  },
  {
    id: '5', name: 'Banarasi Tissue Kurti', price: 1100, originalPrice: 1400,
    description: 'Exquisite Banarasi tissue kurti with delicate zari work. A perfect blend of tradition and contemporary style.',
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600'],
    category: 'Kurtis', rating: 4.6, reviewCount: 156, stock: 12, badge: 'sale',
  },
  {
    id: '6', name: 'Royal Blue Lehenga', price: 5800, originalPrice: 7500,
    description: 'Stunning royal blue lehenga with heavy embroidery and sequin work. Perfect for weddings and special celebrations.',
    images: ['https://images.unsplash.com/photo-1594463750939-ebb28c3f7f75?w=600'],
    category: 'Lehengas', rating: 4.9, reviewCount: 312, stock: 3, badge: 'sale',
  },
  {
    id: '7', name: 'Pastel Pink Anarkali', price: 2200,
    description: 'Graceful pastel pink Anarkali suit with chiffon dupatta. Features intricate thread work on the bodice.',
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600'],
    category: 'Kurtis', rating: 4.3, reviewCount: 78, stock: 20, badge: 'new',
  },
  {
    id: '8', name: 'Golden Jhumka Earrings', price: 450,
    description: 'Traditional golden jhumka earrings with pearl drops. Lightweight and comfortable for all-day wear.',
    images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600'],
    category: 'Accessories', rating: 4.4, reviewCount: 234, stock: 50,
  },
];

export const mockOrders: Order[] = [
  {
    id: 'ORD001', userId: '1', total: 3530,
    items: [{ product: mockProducts[0], quantity: 1 }, { product: mockProducts[1], quantity: 1 }],
    status: 'delivered', createdAt: '2025-02-10',
    address: { id: '1', name: 'Priya Sharma', street: '123 MG Road', city: 'Mumbai', state: 'Maharashtra', zip: '400001', phone: '9876543210' },
  },
  {
    id: 'ORD002', userId: '1', total: 5800,
    items: [{ product: mockProducts[5], quantity: 1 }],
    status: 'shipped', createdAt: '2025-02-13',
    address: { id: '1', name: 'Priya Sharma', street: '123 MG Road', city: 'Mumbai', state: 'Maharashtra', zip: '400001', phone: '9876543210' },
  },
  {
    id: 'ORD003', userId: '2', total: 1100,
    items: [{ product: mockProducts[4], quantity: 1 }],
    status: 'pending', createdAt: '2025-02-14',
    address: { id: '2', name: 'Anita Desai', street: '456 Park Street', city: 'Kolkata', state: 'West Bengal', zip: '700016', phone: '9988776655' },
  },
];
