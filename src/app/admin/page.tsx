export const instant = false;

import { sql } from "@/lib/db";
import { Package, TrendingUp, Wallet, AlertTriangle, ArrowUpRight, ArrowDownRight } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboard() {
  // 1. إحصائيات عامة
  const productCount = await sql`SELECT COUNT(*) as total FROM products`;
  const capitalStats = await sql`SELECT COALESCE(SUM(quantity * buy_price), 0) as total FROM products`;
  const profitStats = await sql`
    SELECT COALESCE(SUM((ii.price - ii.buy_price) * ii.quantity), 0) as total
    FROM invoice_items ii
    JOIN invoices i ON ii.invoice_id = i.id
    WHERE i.type = 'sale'
  `;
  const cashStats = await sql`
    SELECT 
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) -
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as current_balance
    FROM transactions
  `;

  // 2. منتجات منخفضة المخزون
  const lowStockProducts = await sql`
    SELECT name, quantity, min_quantity 
    FROM products 
    WHERE quantity <= min_quantity 
    ORDER BY quantity ASC 
    LIMIT 5
  `;

  // 3. آخر الفواتير
  const recentInvoices = await sql`
    SELECT i.*, c.name as customer_name, s.name as supplier_name
    FROM invoices i
    LEFT JOIN customers c ON i.customer_id = c.id
    LEFT JOIN suppliers s ON i.supplier_id = s.id
    ORDER BY i.created_at DESC
    LIMIT 5
  `;

  const capital = Number(capitalStats[0].total);
  const profit = Number(profitStats[0].total);
  const cashBalance = Number(cashStats[0].current_balance);
  const totalProducts = Number(productCount[0].total);

  return (
    <div className="space-y-6">
      {/* عنوان الصفحة */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">لوحة التحكم</h1>
        <p className="text-[var(--text-secondary)] mt-1">نظرة عامة على أداء المحل</p>
      </div>

      {/* البطاقات الإحصائية */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* رأس المال */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg flex items-center justify-center">
              <Package className="text-[var(--primary-blue)]" size={20} />
            </div>
            <ArrowUpRight className="text-[var(--success)]" size={20} />
          </div>
          <p className="text-sm text-[var(--text-secondary)] mb-1">رأس المال</p>
          <p className="text-amount-lg text-[var(--text-main)]">{capital.toLocaleString()} <span className="text-sm font-normal text-[var(--text-secondary)]">ل.س</span></p>
        </div>

        {/* الأرباح */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-[var(--success)]" size={20} />
            </div>
            <ArrowUpRight className={profit >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"} size={20} />
          </div>
          <p className="text-sm text-[var(--text-secondary)] mb-1">الأرباح</p>
          <p className={`text-2xl font-bold ${profit >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
            {profit.toLocaleString()} <span className="text-sm font-normal text-[var(--text-secondary)]">ل.س</span>
          </p>
        </div>

        {/* الصندوق */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg flex items-center justify-center">
              <Wallet className="text-purple-600" size={20} />
            </div>
            <ArrowUpRight className={cashBalance >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"} size={20} />
          </div>
          <p className="text-sm text-[var(--text-secondary)] mb-1">رصيد الصندوق</p>
          <p className={`text-2xl font-bold ${cashBalance >= 0 ? 'text-[var(--text-main)]' : 'text-[var(--danger)]'}`}>
            {cashBalance.toLocaleString()} <span className="text-sm font-normal text-[var(--text-secondary)]">ل.س</span>
          </p>
        </div>

        {/* المنتجات */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
              <Package className="text-orange-600" size={20} />
            </div>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mb-1">عدد المنتجات</p>
          <p className="text-amount-lg text-[var(--text-main)]">{totalProducts} <span className="text-sm font-normal text-[var(--text-secondary)]">منتج</span></p>
        </div>
      </div>

      {/* القسم السفلي: تنبيهات + آخر الفواتير */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* تنبيهات المخزون */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="text-[var(--warning)]" size={20} />
            <h2 className="text-lg font-bold text-[var(--text-main)]">تنبيهات المخزون</h2>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[var(--text-secondary)] text-sm">المخزون بحالة جيدة ✅</p>
            </div>
          ) : (
            <div className="space-y-2">
              {lowStockProducts.map((p: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-red-500/10 text-red-400 border border-red-500/20 border border-red-100 rounded-lg">
                  <span className="text-sm font-medium text-[var(--text-main)]">{p.name}</span>
                  <span className="text-xs font-bold text-[var(--danger)]">{p.quantity} / {p.min_quantity}</span>
                </div>
              ))}
              <Link href="/admin/products" className="block text-center text-sm text-[var(--primary-blue)] hover:underline pt-2">
                عرض كل المنتجات
              </Link>
            </div>
          )}
        </div>

        {/* آخر الفواتير */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <ArrowDownRight className="text-[var(--primary-blue)]" size={20} />
            <h2 className="text-lg font-bold text-[var(--text-main)]">آخر الفواتير</h2>
          </div>
          {recentInvoices.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[var(--text-secondary)] text-sm">لا توجد فواتير بعد</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentInvoices.map((inv: any) => (
                <div key={inv.id} className="flex items-center justify-between p-3 bg-[var(--background)] rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-main)]">فاتورة #{inv.id}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {inv.type === 'sale' ? 'بيع' : inv.type === 'purchase' ? 'شراء' : 'أول المدة'} - {inv.customer_name || inv.supplier_name || 'نقدي'}
                    </p>
                  </div>
                  <span className="text-amount text-[var(--primary-blue)]">{Number(inv.total).toLocaleString()}</span>
                </div>
              ))}
              <Link href="/admin/invoices" className="block text-center text-sm text-[var(--primary-blue)] hover:underline pt-2">
                عرض كل الفواتير
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}