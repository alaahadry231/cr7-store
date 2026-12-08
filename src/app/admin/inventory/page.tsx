"use client";

import { useState, useEffect } from "react";
import { ClipboardList, Search, Package } from "lucide-react";

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/products/all").then(res => res.json()).then(data => setProducts(data.products || []));
  }, []);

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const totalCapital = filteredProducts.reduce((sum, p) => sum + (Number(p.quantity) * Number(p.buy_price)), 0);
  const totalSell = filteredProducts.reduce((sum, p) => sum + (Number(p.quantity) * Number(p.sell_price)), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">الجرد والمخزون</h1>
        <p className="text-[var(--text-secondary)] mt-1">عرض تفاصيل المخزون وقيمته</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">قيمة المخزون (شراء)</p>
            <Package className="text-[var(--primary-blue)]" size={20} />
          </div>
          <p className="text-amount-lg text-[var(--text-main)]">{totalCapital.toLocaleString()} <span className="text-sm font-normal text-[var(--text-secondary)]">ل.س</span></p>
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">قيمة المخزون (بيع)</p>
            <Package className="text-[var(--success)]" size={20} />
          </div>
          <p className="text-2xl font-bold text-[var(--success)]">{totalSell.toLocaleString()} <span className="text-sm font-normal text-[var(--text-secondary)]">ل.س</span></p>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-[var(--border)] bg-[var(--card)]">
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
            <input 
              type="text" 
              placeholder="بحث عن منتج..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg py-2 pr-10 pl-3 text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]" 
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right min-w-[600px]">
            <thead className="bg-[var(--background)] border-b border-[var(--border)]">
              <tr>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">المنتج</th>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الكمية</th>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">سعر الشراء</th>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">القيمة الإجمالية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filteredProducts.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-[var(--text-secondary)]">لا توجد منتجات مطابقة.</td></tr>
              ) : (
                filteredProducts.map((p: any) => (
                  <tr key={p.id} className="hover:bg-[var(--background)] transition-colors">
                    <td className="p-4 text-sm font-medium text-[var(--text-main)]">{p.name}</td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${p.quantity <= p.min_quantity ? 'bg-red-500/10 text-red-400 border border-red-500/20 text-[var(--danger)]' : 'bg-green-500/10 text-green-400 border border-green-500/20 text-[var(--success)]'}`}>
                        {p.quantity}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-[var(--text-secondary)]">{Number(p.buy_price).toLocaleString()}</td>
                    <td className="p-4 text-amount text-[var(--primary-blue)]">{Number(p.quantity * p.buy_price).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}