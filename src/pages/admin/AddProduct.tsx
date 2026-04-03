import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { mockCategories } from '@/data/mockData';
import { Upload, X } from 'lucide-react';
import { adminAPI } from '@/api/config';
import { useAuth } from '@/context/AuthContext';

const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

const AddProduct = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    stock: '',
    imageUrl: '',
    category: '',
    isOnSale: false,
    isNewArrival: false,
    isFeatured: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please select an image file (e.g. JPG, PNG).', variant: 'destructive' });
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast({ title: 'Image too large', description: `Image must be less than ${MAX_IMAGE_SIZE_MB}MB.`, variant: 'destructive' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm(p => ({ ...p, imageUrl: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setForm(p => ({ ...p, imageUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAdmin) {
      toast({ title: 'Access denied', description: 'Admin access required.', variant: 'destructive' });
      return;
    }

    if (!form.imageUrl) {
      toast({ title: 'Image required', description: 'Please add a product image.', variant: 'destructive' });
      return;
    }

    const price = parseFloat(form.price);
    const stock = parseInt(form.stock, 10);

    if (isNaN(price) || price < 0) {
      toast({ title: 'Invalid price', description: 'Price must be a positive number.', variant: 'destructive' });
      return;
    }

    if (isNaN(stock) || stock < 0) {
      toast({ title: 'Invalid stock', description: 'Stock quantity must be a non-negative number.', variant: 'destructive' });
      return;
    }

    if (!form.name.trim()) {
      toast({ title: 'Name required', description: 'Product name is required.', variant: 'destructive' });
      return;
    }

    if (!form.category) {
      toast({ title: 'Category required', description: 'Please select a category.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      await adminAPI.createProduct({
        name: form.name.trim(),
        price,
        description: form.description.trim(),
        imageUrl: form.imageUrl,
        category: form.category,
        stock,
        isOnSale: form.isOnSale,
        isNewArrival: form.isNewArrival,
        isFeatured: form.isFeatured,
      });

      toast({ title: 'Product Added', description: `${form.name} has been added successfully and is now available in the store.` });

      setForm({
        name: '',
        price: '',
        description: '',
        stock: '',
        imageUrl: '',
        category: '',
        isOnSale: false,
        isNewArrival: false,
        isFeatured: false,
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      navigate('/admin/products');
    } catch (error: any) {
      toast({
        title: 'Failed to add product',
        description: error.response?.data?.message || 'An error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-2xl">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Add New Product</h1>
      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-4">
        {[
          { key: 'name', label: 'Product Name', type: 'text' },
          { key: 'price', label: 'Price (₹)', type: 'number' },
          { key: 'stock', label: 'Stock Quantity', type: 'number' },
        ].map(f => (
          <div key={f.key}>
            <label className="block text-sm font-medium text-foreground mb-1">{f.label}</label>
            <input type={f.type} required value={form[f.key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
              className="w-full border border-input rounded-lg px-4 py-3 text-sm bg-background text-foreground outline-none focus:border-primary" />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Product Image</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
            id="add-product-image"
          />
          {form.imageUrl ? (
            <div className="relative inline-block">
              <img src={form.imageUrl} alt="Preview" className="h-32 w-32 object-cover rounded-lg border border-border" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute -top-2 -right-2 p-1 rounded-full bg-muted hover:bg-destructive text-foreground hover:text-destructive-foreground border border-border"
                aria-label="Remove image"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <label
              htmlFor="add-product-image"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <Upload size={28} className="text-muted-foreground mb-2" />
              <span className="text-sm text-muted-foreground">Click to add an image</span>
            </label>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Category</label>
          <select required value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
            className="w-full border border-input rounded-lg px-4 py-3 text-sm bg-background text-foreground outline-none focus:border-primary">
            <option value="">Select category</option>
            {mockCategories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Description</label>
          <textarea required rows={4} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            className="w-full border border-input rounded-lg px-4 py-3 text-sm bg-background text-foreground outline-none focus:border-primary resize-none" />
        </div>
        <div className="space-y-3 pt-2 border-t border-border">
          <h3 className="text-sm font-semibold text-foreground">Product Labels</h3>
          <p className="text-xs text-muted-foreground">Select one, multiple, or none. These control where the product appears (Sale, New Arrivals, Featured).</p>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isOnSale}
              onChange={e => setForm(p => ({ ...p, isOnSale: e.target.checked }))}
              className="rounded border-input text-primary focus:ring-primary"
            />
            <span className="text-sm text-foreground">On Sale</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isNewArrival}
              onChange={e => setForm(p => ({ ...p, isNewArrival: e.target.checked }))}
              className="rounded border-input text-primary focus:ring-primary"
            />
            <span className="text-sm text-foreground">New Arrival</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={e => setForm(p => ({ ...p, isFeatured: e.target.checked }))}
              className="rounded border-input text-primary focus:ring-primary"
            />
            <span className="text-sm text-foreground">Featured Product</span>
          </label>
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-gold w-full disabled:opacity-50 disabled:cursor-not-allowed">
          {isSubmitting ? 'Adding Product...' : 'Add Product'}
        </button>
      </form>
    </div>
  );
};

export default AddProduct;
