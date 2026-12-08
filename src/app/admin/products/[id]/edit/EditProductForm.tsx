"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import { updateProduct } from "@/actions/products";

export default function EditProductForm({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    name: "",
    buy_price: "",
    sell_price: "",
    quantity: "",
    min_quantity: "5",
    category_id: "",
  });

  useEffect(() => {
    fetch("/api/categories/all").then(res => res.json()).then(data => setCategories(data.categories || []));
    
    fetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.product) {
          setFormData({
            name: data.product.name,
            buy_price: data.product.buy_price.toString(),
            sell_price: data.product.sell_price.toString(),
            quantity: data.product.quantity.toString(),
            min_quantity: data.product.min_quantity.toString(),
            category_id: data.product.category_id?.toString() || "",
          });
        }
        setLoadingData(false);
      })
      .catch(() => setLoadingData(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await updateProduct(Number(id), {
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

  if (loadingData) return <div className="text-center py-20 text-[var(--text-secondary)]">جاري التحميل...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/products" className="text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors p-2 hover:bg-[var(--card)] rounded-lg">
          <ArrowRight size={20} />
        </Link>
        <div>
          <h1 className="text-amount-lg text-[var(--text-main)]">تعديل المنتج</h1>
          <p className="text-sm text-[var(--text-secondary)]">تحديث بيانات المنتج</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-6 shadow-sm">
        {error && (
          <div className="bg-red-500/10 text-red-400 border border-red-500/20 border border-red-200 text-[var(--danger)] p-3 rounded-lg text-sm">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-[var(--text-main)] mb-2">اسم المنتج <span className="text-[var(--danger)]">*</span></label>
          <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">سعر الشراء <span className="text-[var(--danger)]">*</span></label>
            <input type="number" step="0.01" required value={formData.buy_price} onChange={(e) => setFormData({ ...formData, buy_price: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">سعر البيع <span className="text-[var(--danger)]">*</span></label>
            <input type="number" step="0.01" required value={formData.sell_price} onChange={(e) => setFormData({ ...formData, sell_price: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">الكمية الحالية</label>
            <input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" />
            <p className="text-xs text-[var(--text-secondary)] mt-1">يمكن تعديلها يدوياً (للجرد)</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">التصنيف</label>
            <select value={formData.category_id} onChange={(e) => setFormData({ ...formData, category_id: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all">
              <option value="">بدون تصنيف</option>
              {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">الحد الأدنى للتنبيه</label>
            <input type="number" value={formData.min_quantity} onChange={(e) => setFormData({ ...formData, min_quantity: e.target.value })} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all" />
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border)] flex items-center justify-end gap-3">
          <Link href="/admin/products" className="px-5 py-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--background)] transition-colors font-medium">
            إلغاء
          </Link>
          <button type="submit" disabled={loading} className="flex items-center gap-2 bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-6 py-2.5 rounded-lg font-bold transition-colors disabled:opacity-50 shadow-sm">
            <Save size={18} />
            {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
          </button>
        </div>
      </form>
    </div>
  );
}