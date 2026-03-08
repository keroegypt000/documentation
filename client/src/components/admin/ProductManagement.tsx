import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { ImageUploader } from './ImageUploader';

interface ProductManagementProps {
  translations: any;
}

export default function ProductManagement({ translations: t }: ProductManagementProps) {
  const { language } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [productForm, setProductForm] = useState<any>({
    nameAr: '',
    nameEn: '',
    descriptionAr: '',
    descriptionEn: '',
    price: '',
    stock: 0,
    image: '',
    slug: '',
    categoryId: 0,
    sku: '',
  });

  const utils = trpc.useUtils();
  const { data: products = [], isLoading } = trpc.products.allProducts.useQuery();
  const { data: categories = [] } = trpc.categories.list.useQuery();

  const createMutation = trpc.products.create.useMutation({
    onSuccess: () => {
      toast.success(t.success);
      setShowForm(false);
      resetForm();
      utils.products.allProducts.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.products.update.useMutation({
    onSuccess: () => {
      toast.success(t.success);
      setShowForm(false);
      setEditingId(null);
      resetForm();
      utils.products.allProducts.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.products.delete.useMutation({
    onSuccess: () => {
      toast.success(t.success);
      utils.products.allProducts.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const resetForm = () => {
    setProductForm({
      nameAr: '',
      nameEn: '',
      descriptionAr: '',
      descriptionEn: '',
      price: '',
      stock: 0,
      image: '',
      slug: '',
      categoryId: categories[0]?.id || 0,
      sku: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...productForm,
      stock: Number(productForm.stock),
      categoryId: Number(productForm.categoryId),
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    setProductForm({
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      descriptionAr: product.descriptionAr || '',
      descriptionEn: product.descriptionEn || '',
      price: product.price.toString(),
      stock: product.stock,
      image: product.image || '',
      slug: product.slug,
      categoryId: product.categoryId,
      sku: product.sku || '',
    });
    setShowForm(true);
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p =>
      p.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder={t.search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); setEditingId(null); }}>
          <Plus className="mr-2 h-4 w-4" /> {t.add}
        </Button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">{editingId ? t.edit : t.add}</h3>
            <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}><X size={16} /></Button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder={t.nameAr}
                value={productForm.nameAr}
                onChange={(e) => setProductForm({ ...productForm, nameAr: e.target.value })}
                required
              />
              <Input
                placeholder={t.nameEn}
                value={productForm.nameEn}
                onChange={(e) => setProductForm({ ...productForm, nameEn: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                placeholder={t.descriptionAr}
                value={productForm.descriptionAr}
                onChange={(e) => setProductForm({ ...productForm, descriptionAr: e.target.value })}
                className="w-full p-2 border rounded-md"
                rows={3}
              />
              <textarea
                placeholder={t.descriptionEn}
                value={productForm.descriptionEn}
                onChange={(e) => setProductForm({ ...productForm, descriptionEn: e.target.value })}
                className="w-full p-2 border rounded-md"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                type="number"
                step="0.01"
                placeholder={t.price}
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                required
              />
              <Input
                type="number"
                placeholder={t.stock}
                value={productForm.stock}
                onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                required
              />
              <Input
                placeholder={t.slug}
                value={productForm.slug}
                onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                className="w-full p-2 border rounded-md"
                value={productForm.categoryId}
                onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                required
              >
                <option value="">{t.category}</option>
                {categories.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>
                    {language === 'ar' ? cat.nameAr : cat.nameEn}
                  </option>
                ))}
              </select>
              <ImageUploader
                folder="products"
                currentImage={productForm.image}
                onImageSelect={(url) => setProductForm({ ...productForm, image: url })}
                label={t.image}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>{t.cancel}</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t.save}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-white p-4 rounded-lg shadow border flex flex-col">
            <div className="aspect-square bg-gray-100 rounded-md mb-3 overflow-hidden">
              {product.image ? (
                <img src={product.image} alt={product.nameEn} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
            </div>
            <h4 className="font-bold truncate">{language === 'ar' ? product.nameAr : product.nameEn}</h4>
            <div className="flex justify-between items-center mt-auto pt-4">
              <span className="font-semibold text-blue-600">{product.price} KWD</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(product)}><Edit2 size={16} /></Button>
                <Button variant="destructive" size="sm" onClick={() => {
                  if (confirm(t.confirmDelete)) deleteMutation.mutate({ id: product.id });
                }}><Trash2 size={16} /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
