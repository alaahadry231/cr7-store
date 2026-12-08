export const instant = false;

import Link from "next/link";
import { Plus, Users, Search } from "lucide-react";
import { sql } from "@/lib/db";
import DeleteCustomerButton from "@/components/admin/DeleteCustomerButton";

export default async function AdminCustomersPage() {
  const customers = await sql`SELECT * FROM customers ORDER BY created_at DESC`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">العملاء</h1>
          <p className="text-[var(--text-secondary)] mt-1">إدارة حسابات العملاء والديون</p>
        </div>
        <Link href="/admin/customers/new" className="flex items-center gap-2 bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-4 py-2.5 rounded-lg transition-colors font-medium shadow-sm w-full sm:w-auto justify-center">
          <Plus size={18} />
          عميل جديد
        </Link>
      </div>

      {customers.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          <Users size={48} className="text-[var(--text-secondary)] mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-[var(--text-main)] mb-2">لا يوجد عملاء حالياً</h2>
          <p className="text-[var(--text-secondary)] mb-6">اضغط على "عميل جديد" لتبدأ.</p>
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border)] bg-[var(--card)]">
            <div className="relative max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
              <input type="text" placeholder="بحث عن عميل..." className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg py-2 pr-10 pl-3 text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right min-w-[600px]">
              <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">اسم العميل</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">رقم الهاتف</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الرصيد</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {customers.map((c: any) => (
                  <tr key={c.id} className="hover:bg-[var(--background)] transition-colors">
                    <td className="p-4 text-sm font-medium text-[var(--text-main)]">{c.name}</td>
                    <td className="p-4 text-sm text-[var(--text-secondary)] font-mono">{c.phone || '---'}</td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${Number(c.balance) > 0 ? 'bg-red-500/10 text-red-400 border border-red-500/20 text-[var(--danger)]' : 'bg-green-500/10 text-green-400 border border-green-500/20 text-[var(--success)]'}`}>
                        {Number(c.balance).toLocaleString()} ل.س
                      </span>
                    </td>
                    <td className="p-4 flex items-center gap-3">
                      <Link href={`/admin/customers/${c.id}`} className="text-[var(--primary-blue)] hover:text-[#1d4ed8] text-sm font-medium">كشف حساب</Link>
                      <DeleteCustomerButton customerId={c.id} />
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