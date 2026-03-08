import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { ImageUploader } from './ImageUploader';

interface CategoryManagementProps {
  translations: any;
}

export default function CategoryManagement({ translations: t }: CategoryManagementProps) {
  const { language } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [categoryForm, setCategoryForm] = useState<any>({
    nameAr: '',
    nameEn: '',
    descriptionAr: '',
    descriptionEn: '',
    image: '',
    slug: '',
    order: 0,
  });

  const utils = trpc.useUtils();
  const { data: categories = [], isLoading } = trpc.categories.list.useQuery();

  const createMutation = trpc.categories.create.useMutation({
    onSuccess: () => {
      toast.success(t.success);
      setShowForm(false);
      resetForm();
      utils.categories.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.categories.update.useMutation({
    onSuccess: () => {
      toast.success(t.success);
      setShowForm(false);
      setEditingId(null);
      resetForm();
      utils.categories.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.categories.delete.useMutation({
    onSuccess: () => {
      toast.success(t.success);
      utils.categories.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const resetForm = () => {
    setCategoryForm({
      nameAr: '',
      nameEn: '',
      descriptionAr: '',
      descriptionEn: '',
      image: '',
      slug: '',
      order: 0,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...categoryForm,
      order: Number(categoryForm.order),
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (category: any) => {
    setEditingId(category.id);
    setCategoryForm({
      nameAr: category.nameAr,
      nameEn: category.nameEn,
      descriptionAr: category.descriptionAr || '',
      descriptionEn: category.descriptionEn || '',
      image: category.image || '',
      slug: category.slug,
      order: category.order || 0,
    });
    setShowForm(true);
  };

  const filteredCategories = useMemo(() => {
    return categories.filter(c =>
      c.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [categories, searchQuery]);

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
                value={categoryForm.nameAr}
                onChange={(e) => setCategoryForm({ ...categoryForm, nameAr: e.target.value })}
                required
              />
              <Input
                placeholder={t.nameEn}
                value={categoryForm.nameEn}
                onChange={(e) => setCategoryForm({ ...categoryForm, nameEn: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                placeholder={t.descriptionAr}
                value={categoryForm.descriptionAr}
                onChange={(e) => setCategoryForm({ ...categoryForm, descriptionAr: e.target.value })}
                className="w-full p-2 border rounded-md"
                rows={3}
              />
              <textarea
                placeholder={t.descriptionEn}
                value={categoryForm.descriptionEn}
                onChange={(e) => setCategoryForm({ ...categoryForm, descriptionEn: e.target.value })}
                className="w-full p-2 border rounded-md"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder={t.slug}
                value={categoryForm.slug}
                onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                required
              />
              <Input
                type="number"
                placeholder={t.order}
                value={categoryForm.order}
                onChange={(e) => setCategoryForm({ ...categoryForm, order: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
              <ImageUploader
                folder="categories"
                currentImage={categoryForm.image}
                onImageSelect={(url) => setCategoryForm({ ...categoryForm, image: url })}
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
        {filteredCategories.map((category) => (
          <div key={category.id} className="bg-white p-4 rounded-lg shadow border flex flex-col">
            <div className="h-40 bg-gray-100 rounded-md mb-3 overflow-hidden">
              {category.image ? (
                <img src={category.image} alt={category.nameEn} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
            </div>
            <h4 className="font-bold truncate">{language === 'ar' ? category.nameAr : category.nameEn}</h4>
            <div className="flex justify-between items-center mt-auto pt-4">
              <span className="text-sm text-gray-500">Order: {category.order}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(category)}><Edit2 size={16} /></Button>
                <Button variant="destructive" size="sm" onClick={() => {
                  if (confirm(t.confirmDelete)) deleteMutation.mutate({ id: category.id });
                }}><Trash2 size={16} /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
