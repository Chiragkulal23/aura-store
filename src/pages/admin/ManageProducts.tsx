import { useState, useEffect } from 'react';
import { Pencil, Trash2, Loader2 } from 'lucide-react';
import { adminAPI, productAPI } from '@/api/config';
import { toast } from '@/hooks/use-toast';
import type { Product } from '@/types';

function mapBackendProduct(p: any): Product {
  const stock = p.stock ?? 0;
  const isOnSale = Boolean(p.isOnSale);
  const isNewArrival = Boolean(p.isNewArrival);
  const isFeatured = Boolean(p.isFeatured);
  let badge: 'sale' | 'new' | 'sold' | undefined;
  if (stock === 0) badge = 'sold';
  else if (isOnSale) badge = 'sale';
  else if (isNewArrival) badge = 'new';
  return {
    id: String(p._id ?? p.id),
    name: p.name ?? '',
    price: p.price ?? 0,
    description: p.description ?? '',
    images: p.imageUrl ? [p.imageUrl] : [],
    category: p.category ?? '',
    rating: p.rating ?? 0,
    reviewCount: p.reviewCount ?? 0,
    stock,
    badge,
    isOnSale,
    isNewArrival,
    isFeatured,
    createdAt: p.createdAt,
  };
}

const ManageProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const response = await productAPI.getAll();
        const backendProducts = Array.isArray(response.data) ? response.data : [];
        setProducts(backendProducts.map(mapBackendProduct));
      } catch (err: any) {
        toast({
          title: 'Failed to load products',
          description: err.response?.data?.message || 'An error occurred.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await adminAPI.deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      toast({ title: 'Product deleted', description: 'Product has been removed from the database.' });
    } catch (err: any) {
      toast({
        title: 'Failed to delete product',
        description: err.response?.data?.message || 'An error occurred.',
        variant: 'destructive',
      });
    }
  };

  const handleToggleLabel = async (productId: string, field: 'isOnSale' | 'isNewArrival' | 'isFeatured', value: boolean) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    try {
      await adminAPI.updateProduct(productId, { [field]: value });
      setProducts(prev =>
        prev.map(p => (p.id === productId ? { ...p, [field]: value } : p))
      );
      toast({ title: 'Product updated', description: 'Labels updated. Changes will appear on the store.' });
    } catch (err: any) {
      toast({
        title: 'Failed to update product',
        description: err.response?.data?.message || 'An error occurred.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Manage Products</h1>
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Loading products...</span>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/50 text-muted-foreground">
                <th className="text-left py-3 px-4">Product</th>
                <th className="text-left py-3 px-4">Category</th>
                <th className="text-left py-3 px-4">Price</th>
                <th className="text-left py-3 px-4">Stock</th>
                <th className="text-left py-3 px-4">Sale</th>
                <th className="text-left py-3 px-4">New</th>
                <th className="text-left py-3 px-4">Featured</th>
                <th className="text-left py-3 px-4">Actions</th>
              </tr></thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-muted-foreground">
                      No products found. Add your first product!
                    </td>
                  </tr>
                ) : (
                  products.map(p => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded object-cover" />
                      <span className="font-medium text-foreground line-clamp-1">{p.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{p.category}</td>
                  <td className="py-3 px-4 text-foreground">₹{p.price.toLocaleString()}</td>
                  <td className="py-3 px-4"><span className={p.stock > 0 ? 'text-badge-new' : 'text-badge-sale'}>{p.stock}</span></td>
                  <td className="py-3 px-4">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!p.isOnSale}
                        onChange={e => handleToggleLabel(p.id, 'isOnSale', e.target.checked)}
                        className="rounded border-input text-primary"
                      />
                      <span className="text-xs text-muted-foreground">Sale</span>
                    </label>
                  </td>
                  <td className="py-3 px-4">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!p.isNewArrival}
                        onChange={e => handleToggleLabel(p.id, 'isNewArrival', e.target.checked)}
                        className="rounded border-input text-primary"
                      />
                      <span className="text-xs text-muted-foreground">New</span>
                    </label>
                  </td>
                  <td className="py-3 px-4">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!p.isFeatured}
                        onChange={e => handleToggleLabel(p.id, 'isFeatured', e.target.checked)}
                        className="rounded border-input text-primary"
                      />
                      <span className="text-xs text-muted-foreground">Featured</span>
                    </label>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-badge-sale/10 text-badge-sale transition-colors" title="Delete"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProducts;
