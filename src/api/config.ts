import axios from 'axios';
import { getApiBase } from '@/config/api';

type CreateOrderPayload = {
  customerName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  /** Optional: cart items from frontend (used when backend cart is empty). Send name & price when productId is not a MongoDB ObjectId (e.g. mock data). */
  items?: { productId: string; quantity: number; name?: string; price?: number }[];
};

type CreateProductPayload = {
  name: string;
  price: number;
  description?: string;
  imageUrl?: string;
  category?: string;
  stock?: number;
  isOnSale?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
};

type UpdateProductPayload = Partial<CreateProductPayload>;

const BASE_API_URL = getApiBase();

const api = axios.create({
  baseURL: BASE_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect if not already on login/signup page
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/signup') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
};

export const productAPI = {
  getAll: (params?: Record<string, string>) =>
    api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
};

export const cartAPI = {
  add: (data: { productId: string; quantity: number }) =>
    api.post('/cart/add', data),
  get: () => api.get('/cart'),
  remove: (productId: string) => api.delete(`/cart/${productId}`),
};

export const orderAPI = {
  getUserOrders: () => api.get('/orders/user'),
  create: (data: CreateOrderPayload) => api.post('/orders/create', data),
  cancel: (id: string) => api.put(`/orders/${id}/cancel`),
};

export const adminAPI = {
  createProduct: (data: CreateProductPayload) => api.post('/admin/products', data),
  updateProduct: (id: string, data: UpdateProductPayload) =>
    api.put(`/admin/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/admin/products/${id}`),
  getOrders: () => api.get('/admin/orders'),
  updateOrderStatus: (id: string, status: string) =>
    api.put(`/admin/orders/${id}/status`, { status }),
};
