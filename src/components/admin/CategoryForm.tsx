"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createCategory } from "@/actions/categories";

export default function CategoryForm() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await createCategory({ name });
    
    if (res.success) {
      setName("");
      router.refresh();
    } else {
      setError(res.error || "حدث خطأ");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="اسم التصنيف الجديد (مثال: عطور)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="flex-1 bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] transition-all"
        />
        <button 
          type="submit" 
          disabled={loading} 
          className="bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-6 py-2.5 rounded-lg font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus size={18} />
          إضافة تصنيف
        </button>
      </div>
      {error && <p className="text-[var(--danger)] text-sm mt-3 bg-red-500/10 text-red-400 border border-red-500/20 p-2 rounded-lg">{error}</p>}
    </form>
  );
}