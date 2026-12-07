export const instant = false;

import { BarChart3, TrendingUp, TrendingDown, Wallet, Users, Truck, Package } from "lucide-react";
import { sql } from "@/lib/db";

export default async function ReportsPage() {
  const salesStats = await sql`
    SELECT COALESCE(SUM(total), 0) as total_sales, COUNT(*) as invoice_count
    FROM invoices WHERE type = 'sale'
  `;
  const purchaseStats = await sql`
    SELECT COALESCE(SUM(total), 0) as total_purchases
    FROM invoices WHERE type = 'purchase'
  `;
  const cashStats = await sql`
    SELECT 
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense
    FROM transactions
  `;
  const stockStats = await sql`
    SELECT COUNT(*) as product_count, COALESCE(SUM(quantity * buy_price), 0) as stock_value
    FROM products
  `;
  const customerDebts = await sql`SELECT COALESCE(SUM(balance), 0) as total FROM customers WHERE balance > 0`;
  const supplierDebts = await sql`SELECT COALESCE(SUM(balance), 0) as total FROM suppliers WHERE balance > 0`;
  
  const profitStats = await sql`
    SELECT COALESCE(SUM((ii.price - ii.buy_price) * ii.quantity), 0) as total
    FROM invoice_items ii
    JOIN invoices i ON ii.invoice_id = i.id
    WHERE i.type = 'sale'
  `;

  const netCash = Number(cashStats[0].total_income) - Number(cashStats[0].total_expense);
  const grossProfit = Number(profitStats[0].total);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">التقارير والإحصائيات</h1>
        <p className="text-[var(--text-secondary)] mt-1">نظرة شاملة على أداء المحل</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">إجمالي المبيعات</p>
            <TrendingUp className="text-[var(--success)]" size={20} />
          </div>
          <p className="text-amount-lg text-[var(--text-main)]">{Number(salesStats[0].total_sales).toLocaleString()}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">{salesStats[0].invoice_count} فاتورة</p>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">إجمالي المشتريات</p>
            <TrendingDown className="text-[var(--danger)]" size={20} />
          </div>
          <p className="text-amount-lg text-[var(--text-main)]">{Number(purchaseStats[0].total_purchases).toLocaleString()}</p>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">رصيد الصندوق</p>
            <Wallet className={netCash >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"} size={20} />
          </div>
          <p className={`text-2xl font-bold ${netCash >= 0 ? 'text-[var(--text-main)]' : 'text-[var(--danger)]'}`}>{netCash.toLocaleString()}</p>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[var(--text-secondary)]">قيمة المخزون</p>
            <Package className="text-[var(--primary-blue)]" size={20} />
          </div>
          <p className="text-amount-lg text-[var(--text-main)]">{Number(stockStats[0].stock_value).toLocaleString()}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">{stockStats[0].product_count} منتج</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--text-main)] mb-4">الديون (الحسابات)</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-[var(--border)] pb-2">
              <div className="flex items-center gap-2"><Users className="text-[var(--danger)]" size={18} /><span className="text-sm text-[var(--text-secondary)]">ديون العملاء (لنا)</span></div>
              <span className="text-sm font-bold text-[var(--danger)]">{Number(customerDebts[0].total).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center border-b border-[var(--border)] pb-2">
              <div className="flex items-center gap-2"><Truck className="text-[var(--danger)]" size={18} /><span className="text-sm text-[var(--text-secondary)]">ديون الموردين (علينا)</span></div>
              <span className="text-sm font-bold text-[var(--danger)]">{Number(supplierDebts[0].total).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-[var(--text-main)] font-bold">صافي الديون</span>
              <span className="text-[var(--primary-blue)] font-bold">{(Number(customerDebts[0].total) - Number(supplierDebts[0].total)).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--text-main)] mb-4">الربح الإجمالي</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-[var(--border)] pb-2">
              <span className="text-sm text-[var(--text-secondary)]">المبيعات</span>
              <span className="text-sm font-bold text-[var(--success)]">{Number(salesStats[0].total_sales).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center border-b border-[var(--border)] pb-2">
              <span className="text-sm text-[var(--text-secondary)]">تكلفة البضاعة المباعة</span>
              <span className="text-sm font-bold text-[var(--danger)]">{(Number(salesStats[0].total_sales) - grossProfit).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-[var(--text-main)] font-bold">الربح الإجمالي</span>
              <span className={`font-bold ${grossProfit >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>{grossProfit.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}