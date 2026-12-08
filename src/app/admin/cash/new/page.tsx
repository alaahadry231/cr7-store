"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save, Wallet } from "lucide-react";
import { createTransaction } from "@/actions/transactions";

export default function NewCashTransactionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [customers, setCustomers] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    type: "income" as "income" | "expense",
    amount: "",
    description: "",
    customer_id: "",
    supplier_id: "",
  });

  useEffect(() => {
    fetch("/api/customers/all").then(res => res.json()).then(data => setCustomers(data.customers || []));
    fetch("/api/suppliers/all").then(res => res.json()).then(data => setSuppliers(data.suppliers || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await createTransaction({
      ...formData,
      customer_id: formData.type === "income" && formData.customer_id ? Number(formData.customer_id) : null,
      supplier_id: formData.type === "expense" && formData.supplier_id ? Number(formData.supplier_id) : null,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/cash");
      router.refresh();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* الهيدر */}
      <div className="flex items-center gap-3">
        <Link href="/admin/cash" className="text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors p-2 hover:bg-[var(--card)] rounded-lg">
          <ArrowRight size={20} />
        </Link>
        <div>
          <h1 className="text-amount-lg text-[var(--text-main)]">إضافة حركة مالية</h1>
          <p className="text-sm text-[var(--text-secondary)]">تسجيل قبض أو دفع في الصندوق</p>
        </div>
      </div>

      {/* الفورم */}
      <form onSubmit={handleSubmit} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-5 shadow-sm">
        {error && (
          <div className="bg-red-500/10 text-red-400 border border-red-500/20 border border-red-200 text-[var(--danger)] p-3 rounded-lg text-sm">{error}</div>
        )}

        {/* نوع الحركة */}
        <div>
          <label className="block text-sm font-medium text-[var(--text-main)] mb-2">نوع الحركة <span className="text-[var(--danger)]">*</span></label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: "income", supplier_id: "" })}
              className={`py-3 rounded-lg font-bold transition-all border flex items-center justify-center gap-2 ${
                formData.type === "income"
                  ? "bg-green-500/10 text-green-400 border border-green-500/20 border-[var(--success)] text-[var(--success)]"
                  : "bg-[var(--background)] border-[var(--border)] text-[var(--text-secondary)]"
              }`}
            >
              قبض (إيراد)
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: "expense", customer_id: "" })}
              className={`py-3 rounded-lg font-bold transition-all border flex items-center justify-center gap-2 ${
                formData.type === "expense"
                  ? "bg-red-500/10 text-red-400 border border-red-500/20 border-[var(--danger)] text-[var(--danger)]"
                  : "bg-[var(--background)] border-[var(--border)] text-[var(--text-secondary)]"
              }`}
            >
              دفع (مصروف)
            </button>
          </div>
        </div>

        {/* العميل / المورد */}
        {formData.type === "income" ? (
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">العميل (اختياري)</label>
            <select
              value={formData.customer_id}
              onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]"
            >
              <option value="">بدون ربط بعميل</option>
              {customers.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name} (عليه: {Number(c.balance).toLocaleString()})</option>
              ))}
            </select>
            <p className="text-xs text-[var(--text-secondary)] mt-1">إذا ربطت الحركة بعميل، رح ينقص رصيده تلقائياً.</p>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-[var(--text-main)] mb-2">المورد (اختياري)</label>
            <select
              value={formData.supplier_id}
              onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]"
            >
              <option value="">بدون ربط بمورد</option>
              {suppliers.map((s: any) => (
                <option key={s.id} value={s.id}>{s.name} (له: {Number(s.balance).toLocaleString()})</option>
              ))}
            </select>
            <p className="text-xs text-[var(--text-secondary)] mt-1">إذا ربطت الحركة بمورد، رح ينقص رصيده تلقائياً.</p>
          </div>
        )}

        {/* المبلغ */}
        <div>
          <label className="block text-sm font-medium text-[var(--text-main)] mb-2">المبلغ <span className="text-[var(--danger)]">*</span></label>
          <input
            type="number"
            step="0.01"
            required
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all"
            placeholder="0.00"
          />
        </div>

        {/* الوصف */}
        <div>
          <label className="block text-sm font-medium text-[var(--text-main)] mb-2">الوصف</label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all resize-none"
            placeholder="مثال: دفعة من الحساب، إيجار المحل..."
          />
        </div>

        {/* الأزرار */}
        <div className="pt-4 border-t border-[var(--border)] flex items-center justify-end gap-3">
          <Link href="/admin/cash" className="px-5 py-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--background)] transition-colors font-medium">
            إلغاء
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-6 py-2.5 rounded-lg font-bold transition-colors disabled:opacity-50 shadow-sm"
          >
            <Save size={18} />
            {loading ? "جاري الحفظ..." : "حفظ الحركة"}
          </button>
        </div>
      </form>
    </div>
  );
}