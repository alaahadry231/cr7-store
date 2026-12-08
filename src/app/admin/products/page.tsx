export const instant = false;

import Link from "next/link";
import { Plus, Package, AlertTriangle, Search, Edit, Trash2 } from "lucide-react";
import { sql } from "@/lib/db";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export default async function AdminProductsPage() {
  const products = await sql`
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.created_at DESC
  `;

  const stats = await sql`
    SELECT 
      COUNT(*) as total_products,
      COALESCE(SUM(quantity * buy_price), 0) as total_capital,
      COUNT(*) FILTER (WHERE quantity <= min_quantity) as low_stock_count
    FROM products
  `;

  return (
    <div className="space-y-6">
      {/* عنوان الصفحة + زر الإضافة */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">المنتجات</h1>
          <p className="text-[var(--text-secondary)] mt-1">إدارة المنتجات والمخزون</p>
        </div>
        <Link 
          href="/admin/products/new" 
          className="flex items-center gap-2 bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-4 py-2.5 rounded-lg transition-colors font-medium shadow-sm w-full sm:w-auto justify-center"
        >
          <Plus size={18} />
          منتج جديد
        </Link>
      </div>

      {/* البطاقات الإحصائية */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">إجمالي المنتجات</p>
            <Package className="text-[var(--primary-blue)]" size={20} />
          </div>
          <p className="text-amount-lg text-[var(--text-main)]">{stats[0].total_products}</p>
        </div>
        
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">قيمة المخزون</p>
            <Package className="text-[var(--success)]" size={20} />
          </div>
          <p className="text-amount-lg text-[var(--text-main)]">
            {Number(stats[0].total_capital).toLocaleString()} <span className="text-sm font-normal text-[var(--text-secondary)]">ل.س</span>
          </p>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">منتجات منخفضة المخزون</p>
            <AlertTriangle className="text-[var(--danger)]" size={20} />
          </div>
          <p className="text-2xl font-bold text-[var(--danger)]">{stats[0].low_stock_count}</p>
        </div>
      </div>

      {/* الجدول */}
      {products.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          <Package size={48} className="text-[var(--text-secondary)] mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-[var(--text-main)] mb-2">لا توجد منتجات حالياً</h2>
          <p className="text-[var(--text-secondary)] mb-6">اضغط على "منتج جديد" لتبدأ.</p>
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border)] bg-[var(--card)]">
            <div className="relative max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
              <input 
                type="text" 
                placeholder="بحث عن منتج..." 
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg py-2 pr-10 pl-3 text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]" 
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-right min-w-[700px]">
              <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">المنتج</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">التصنيف</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">سعر الشراء</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">سعر البيع</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الكمية</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {products.map((prod: any) => (
                  <tr key={prod.id} className="hover:bg-[var(--background)] transition-colors">
                    <td className="p-4 text-sm font-medium text-[var(--text-main)]">{prod.name}</td>
                    <td className="p-4 text-sm text-[var(--text-secondary)]">
                      {prod.category_name || <span className="text-xs text-gray-400">بدون تصنيف</span>}
                    </td>
                    <td className="p-4 text-sm text-[var(--text-secondary)]">{Number(prod.buy_price).toLocaleString()}</td>
                    <td className="p-4 text-amount text-[var(--primary-blue)]">{Number(prod.sell_price).toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                        prod.quantity <= prod.min_quantity 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20 text-[var(--danger)]' 
                          : 'bg-green-500/10 text-green-400 border border-green-500/20 text-[var(--success)]'
                      }`}>
                        {prod.quantity}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Link href={`/admin/products/${prod.id}/edit`} className="text-[var(--primary-blue)] hover:text-[#1d4ed8] transition-colors" title="تعديل">
                          <Edit size={18} />
                        </Link>
                        <DeleteProductButton productId={prod.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}