'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { LogOut, LayoutDashboard, ShoppingBag, List, ClipboardList, Image as ImageIcon, Sparkles } from 'lucide-react';
import { trpc } from '@/lib/trpc';

// Import management components
import ProductManagement from '@/components/admin/ProductManagement';
import CategoryManagement from '@/components/admin/CategoryManagement';
import OrdersManagement from './OrdersManagement';
import BannerManagement from './BannerManagement';
import ImageManagement from './ImageManagement';

type Tab = 'products' | 'categories' | 'orders' | 'banners' | 'images';

const translations = {
  ar: {
    dashboard: 'لوحة التحكم',
    products: 'المنتجات',
    categories: 'الفئات',
    orders: 'الطلبات',
    banners: 'البنرات',
    images: 'الصور',
    logout: 'تسجيل الخروج',
    search: 'بحث',
    add: 'إضافة',
    edit: 'تعديل',
    delete: 'حذف',
    save: 'حفظ',
    cancel: 'إلغاء',
    image: 'الصورة',
    nameAr: 'الاسم بالعربية',
    nameEn: 'الاسم بالإنجليزية',
    price: 'السعر',
    stock: 'المخزون',
    slug: 'الرابط',
    category: 'الفئة',
    order: 'الترتيب',
    confirmDelete: 'هل أنت متأكد من الحذف؟',
    success: 'تم بنجاح',
    error: 'حدث خطأ',
    noData: 'لا توجد بيانات',
  },
  en: {
    dashboard: 'Dashboard',
    products: 'Products',
    categories: 'Categories',
    orders: 'Orders',
    banners: 'Banners',
    images: 'Images',
    logout: 'Logout',
    search: 'Search',
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    image: 'Image',
    nameAr: 'Arabic Name',
    nameEn: 'English Name',
    price: 'Price',
    stock: 'Stock',
    slug: 'Slug',
    category: 'Category',
    order: 'Order',
    confirmDelete: 'Are you sure?',
    success: 'Success',
    error: 'Error',
    noData: 'No data',
  }
};

export default function AdminDashboard() {
  const { language, setLanguage } = useLanguage();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<Tab>('products');

  const t = translations[language as keyof typeof translations];
  const { mutate: logout } = trpc.admin.logout.useMutation({
    onSuccess: () => {
      localStorage.removeItem('adminToken');
      setLocation('/admin-login');
    }
  });

  const handleLogout = () => {
    logout();
  };

  const tabs = [
    { id: 'products', label: t.products, icon: ShoppingBag },
    { id: 'categories', label: t.categories, icon: List },
    { id: 'orders', label: t.orders, icon: ClipboardList },
    { id: 'banners', label: t.banners, icon: Sparkles },
    { id: 'images', label: t.images, icon: ImageIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white shadow-md z-10">
        <div className="p-6 border-b flex justify-between items-center">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="text-blue-600" />
            <h1 className="text-xl font-bold">{t.dashboard}</h1>
          </div>
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className="md:hidden p-2 bg-gray-100 rounded-md text-sm font-medium"
          >
            {language === 'ar' ? 'EN' : 'AR'}
          </button>
        </div>
        <nav className="p-4 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-50 text-blue-600 font-semibold'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <tab.icon size={20} />
              <span>{tab.label}</span>
            </button>
          ))}
          <div className="pt-4 mt-4 border-t">
            <button
              onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
              className="hidden md:flex w-full items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors mb-2"
            >
              <span>{language === 'ar' ? 'English' : 'العربية'}</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut size={20} />
              <span>{t.logout}</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800">
              {tabs.find(tab => tab.id === activeTab)?.label}
            </h2>
          </header>

          <div className="bg-white rounded-xl shadow-sm p-6 min-h-[600px]">
            {activeTab === 'products' && <ProductManagement translations={t} />}
            {activeTab === 'categories' && <CategoryManagement translations={t} />}
            {activeTab === 'orders' && <OrdersManagement />}
            {activeTab === 'banners' && <BannerManagement />}
            {activeTab === 'images' && <ImageManagement />}
          </div>
        </div>
      </main>
    </div>
  );
}
