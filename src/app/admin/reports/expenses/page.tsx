"use client";

import { useState, useEffect } from "react";
import { ArrowRight, Filter, Receipt } from "lucide-react";
import Link from "next/link";

export default function ExpensesReportPage() {
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");
  const [transactions, setTransactions] = useState<any[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetch(`/api/reports/expenses?period=${period}`)
      .then(res => res.json())
      .then(data => {
        setTransactions(data.transactions || []);
        setTotal(data.total || 0);
      });
  }, [period]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/reports" className="text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors p-2 hover:bg-[var(--card)] rounded-lg">
          <ArrowRight size={20} />
        </Link>
        <div>
          <h1 className="text-amount-lg text-[var(--text-main)]">تقرير المصاريف</h1>
          <p className="text-sm text-[var(--text-secondary)]">إجمالي المصاريف: <span className="text-[var(--danger)] font-bold">{total.toLocaleString()} ل.س</span></p>
        </div>
      </div>

      <div className="flex gap-2 bg-[var(--card)] border border-[var(--border)] p-1.5 rounded-xl w-fit">
        {[
          { id: "week", label: "آخر أسبوع" },
          { id: "month", label: "آخر شهر" },
          { id: "year", label: "آخر سنة" },
        ].map(p => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${period === p.id ? "bg-[var(--primary-blue)] text-white shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right min-w-[500px]">
            <thead className="bg-[var(--background)] border-b border-[var(--border)]">
              <tr>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">التاريخ</th>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الوصف</th>
                <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">المبلغ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {transactions.length === 0 ? (
                <tr><td colSpan={3} className="p-8 text-center text-[var(--text-secondary)]">لا توجد مصاريف في هذه الفترة.</td></tr>
              ) : (
                transactions.map((t: any) => (
                  <tr key={t.id} className="hover:bg-[var(--background)] transition-colors">
                    <td className="p-4 text-sm text-[var(--text-secondary)]">{new Date(t.created_at).toLocaleDateString('ar-EG')}</td>
                    <td className="p-4 text-sm text-[var(--text-main)]">{t.description || '---'}</td>
                    <td className="p-4 text-sm font-bold text-[var(--danger)]">{Number(t.amount).toLocaleString()}</td>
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