export const instant = false;

import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { sql } from "@/lib/db";

async function SupplierDetails({ id }: { id: string }) {
  const supplierId = Number(id);
  
  const supplier = await sql`SELECT * FROM suppliers WHERE id = ${supplierId}`;
  if (supplier.length === 0) return <div className="text-[var(--text-main)] text-center py-10">المورد غير موجود</div>;

  const invoices = await sql`
    SELECT id, 'invoice' as source, total as amount, created_at, 'فاتورة شراء #' || id as description
    FROM invoices WHERE supplier_id = ${supplierId} AND type = 'purchase'
  `;
  
  const payments = await sql`
    SELECT id, 'payment' as source, amount, created_at, COALESCE(description, 'دفعة') as description
    FROM transactions WHERE supplier_id = ${supplierId} AND type = 'expense'
  `;

  const allTransactions = [...invoices, ...payments].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/statement" className="text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors p-2 hover:bg-[var(--card)] rounded-lg">
          <ArrowRight size={20} />
        </Link>
        <div>
          <h1 className="text-amount-lg text-[var(--text-main)]">كشف حساب: {supplier[0].name}</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            الرصيد الحالي (له): <span className={`font-bold ${Number(supplier[0].balance) > 0 ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>{Number(supplier[0].balance).toLocaleString()} ل.س</span>
          </p>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right min-w-[600px]">
            <thead className="bg-[var(--background)] border-b border-[var(--border)]">
              <tr>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">التاريخ</th>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">البيان</th>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">مدين (علينا)</th>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">دائن (دفعنا)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {allTransactions.map((t: any, idx) => (
                <tr key={idx} className="hover:bg-[var(--background)] transition-colors">
                  <td className="p-4 text-sm text-[var(--text-secondary)]">{new Date(t.created_at).toLocaleDateString('ar-EG')}</td>
                  <td className="p-4 text-sm text-[var(--text-main)]">{t.description}</td>
                  <td className="p-4 text-sm text-[var(--danger)]">{t.source === 'invoice' ? Number(t.amount).toLocaleString() : '-'}</td>
                  <td className="p-4 text-sm text-[var(--success)]">{t.source === 'payment' ? Number(t.amount).toLocaleString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="text-center py-20 text-[var(--text-secondary)]">جاري التحميل...</div>}>
      <SupplierDetailsWrapper params={params} />
    </Suspense>
  );
}

async function SupplierDetailsWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SupplierDetails id={id} />;
}