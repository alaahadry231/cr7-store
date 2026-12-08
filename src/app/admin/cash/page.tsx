export const instant = false;

import { Wallet, Plus, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import Link from "next/link";
import { sql } from "@/lib/db";
import DeleteTransactionButton from "@/components/admin/DeleteTransactionButton";

export default async function CashPage() {
  const transactions = await sql`SELECT * FROM transactions ORDER BY created_at DESC LIMIT 50`;
  const balance = await sql`
    SELECT 
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) -
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as current_balance
    FROM transactions
  `;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">الصندوق</h1>
          <p className="text-[var(--text-secondary)] mt-1">إدارة المقبوضات والمصاريف</p>
        </div>
        <Link href="/admin/cash/new" className="flex items-center gap-2 bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-4 py-2.5 rounded-lg transition-colors font-medium shadow-sm w-full sm:w-auto justify-center">
          <Plus size={18} />
          حركة جديدة
        </Link>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
        <p className="text-sm text-[var(--text-secondary)] mb-2">رصيد الصندوق الحالي</p>
        <h2 className={`text-amount-xl ${Number(balance[0].current_balance) >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
          {Number(balance[0].current_balance).toLocaleString()} <span className="text-lg font-normal text-[var(--text-secondary)]">ل.س</span>
        </h2>
      </div>

      {transactions.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          <Wallet size={48} className="text-[var(--text-secondary)] mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-[var(--text-main)] mb-2">لا توجد حركات مالية</h2>
          <p className="text-[var(--text-secondary)] mb-6">اضغط على "حركة جديدة" لتبدأ.</p>
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right min-w-[600px]">
              <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">النوع</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">المبلغ</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الوصف</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">التاريخ</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {transactions.map((t: any) => (
                  <tr key={t.id} className="hover:bg-[var(--background)] transition-colors">
                    <td className="p-4">
                      {t.type === 'income' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-green-500/10 text-green-400 border border-green-500/20 text-[var(--success)] px-2.5 py-1 rounded-full"><ArrowUpCircle size={14} /> قبض</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20 text-[var(--danger)] px-2.5 py-1 rounded-full"><ArrowDownCircle size={14} /> دفع</span>
                      )}
                    </td>
                    <td className={`p-4 text-sm font-bold ${t.type === 'income' ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                      {t.type === 'income' ? '+' : '-'}{Number(t.amount).toLocaleString()} ل.س
                    </td>
                    <td className="p-4 text-sm text-[var(--text-secondary)]">{t.description || '---'}</td>
                    <td className="p-4 text-sm text-[var(--text-secondary)]">{new Date(t.created_at).toLocaleDateString('ar-EG')}</td>
                    <td className="p-4">
                      <DeleteTransactionButton transactionId={t.id} />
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