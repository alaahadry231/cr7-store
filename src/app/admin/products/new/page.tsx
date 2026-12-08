"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save, Info, Package } from "lucide-react";
import { createProduct } from "@/actions/products";

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    name: "",
    buy_price: "",
    sell_price: "",
    min_quantity: "5",
    category_id: "",
  });

  useEffect(() => {
    fetch("/api/categories/all").then(res => res.json()).then(data => setCategories(data.categories || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await createProduct({
      ...formData,
      category_id: formData.category_id ? Number(formData.category_id) : null,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/products");
      router.refresh();
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* الهيدر */}
      <div className="flex items-center gap-3">
        <Link href="/admin/products" className="text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors p-2 hover:bg-[var(--card)] rounded-lg">
          <ArrowRight size={20} />
        </Link>
        <div>
          <h1 className="text-amount-lg text-[var(--text-main)]">إضافة منتج جديد</h1>
          <p className="text-sm text-[var(--text-secondary)]">أدخل بيانات المنتج لإضافته إلى المخزون</p>
        </div>
      </div>

      {/* الفورم */}
      <form onSubmit={handleSubmit} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-6 shadow-sm">
        {error && (
          <div className="bg-red-500/10 text-red-400 border border-red-500/20 border border-red-200 text-[var(--danger)] p-3 rounded-lg text-sm">{error}</div>
        )}

        {/* اسم المنتج */}
        <div>
          <label className="block text-sm font-medium text-[var(--text-main)] mb-2">اسم المنتج <span className="text-[var(--danger)]">*</span></label>
          <input 
            type="text" 
            required 
            value={formData.name} 
            onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
            className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" 
            placeholder="مثال: عطر رجالي"
          />
        </div>

        {/* الأسعار */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">سعر الشراء <span className="text-[var(--danger)]">*</span></label>
            <input 
              type="number" 
              step="0.01" 
              required 
              value={formData.buy_price} 
              onChange={(e) => setFormData({ ...formData, buy_price: e.target.value })} 
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" 
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">سعر البيع <span className="text-[var(--danger)]">*</span></label>
            <input 
              type="number" 
              step="0.01" 
              required 
              value={formData.sell_price} 
              onChange={(e) => setFormData({ ...formData, sell_price: e.target.value })} 
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" 
              placeholder="0.00"
            />
          </div>
        </div>

        {/* التصنيف + الحد الأدنى */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">التصنيف</label>
            <select 
              value={formData.category_id} 
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })} 
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all"
            >
              <option value="">بدون تصنيف</option>
              {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">الحد الأدنى للتنبيه</label>
            <input 
              type="number" 
              value={formData.min_quantity} 
              onChange={(e) => setFormData({ ...formData, min_quantity: e.target.value })} 
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" 
            />
          </div>
        </div>

        {/* ملاحظة */}
        <div className="bg-blue-500/10 text-blue-400 border border-blue-500/20 border border-blue-100 p-4 rounded-lg flex items-start gap-3">
          <Info className="text-[var(--primary-blue)] shrink-0 mt-0.5" size={18} />
          <p className="text-sm text-[var(--primary-blue)]">
            ملاحظة: المنتج رح ينضاف بكمية 0. عشان تضيف كمية للمخزون، لازم تسجل <Link href="/admin/invoices/new" className="font-bold underline">فاتورة شراء</Link> أو <Link href="/admin/invoices/new" className="font-bold underline">بضاعة أول المدة</Link>.
          </p>
        </div>

        {/* الأزرار */}
        <div className="pt-4 border-t border-[var(--border)] flex items-center justify-end gap-3">
          <Link href="/admin/products" className="px-5 py-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--background)] transition-colors font-medium">
            إلغاء
          </Link>
          <button 
            type="submit" 
            disabled={loading} 
            className="flex items-center gap-2 bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-6 py-2.5 rounded-lg font-bold transition-colors disabled:opacity-50 shadow-sm"
          >
            <Save size={18} />
            {loading ? "جاري الحفظ..." : "حفظ المنتج"}
          </button>
        </div>
      </form>
    </div>
  );
}