"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import { createCustomer } from "@/actions/customers";

export default function NewCustomerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    balance: "0",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await createCustomer(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/customers");
      router.refresh();
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/customers" className="text-gray-400 hover:text-white transition-colors">
          <ArrowRight size={24} />
        </Link>
        <h1 className="text-2xl font-bold text-white">إضافة عميل جديد</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-6">
        {error && <div className="bg-red-500/10 text-red-400 border border-red-500/200/10 border border-red-500 text-red-500 p-3 rounded-lg text-sm">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">اسم العميل *</label>
          <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">رقم الهاتف</label>
          <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">الرصيد الافتتاحي (اختياري)</label>
          <input type="number" value={formData.balance} onChange={(e) => setFormData({ ...formData, balance: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary" />
          <p className="text-xs text-gray-500 mt-1">إذا كان العميل مدين لك بمبلغ سابق، اكتبه هنا.</p>
        </div>

        <div className="pt-4 border-t border-border flex justify-end gap-3">
          <Link href="/admin/customers" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-background transition-colors">إلغاء</Link>
          <button type="submit" disabled={loading} className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg font-bold transition-colors disabled:opacity-50">
            <Save size={18} />
            {loading ? "جاري الحفظ..." : "حفظ العميل"}
          </button>
        </div>
      </form>
    </div>
  );
}