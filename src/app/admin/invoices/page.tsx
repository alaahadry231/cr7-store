export const instant = false;

import Link from "next/link";
import { Plus, FileText, Search } from "lucide-react";
import { sql } from "@/lib/db";
import DeleteInvoiceButton from "@/components/admin/DeleteInvoiceButton";

export default async function InvoicesPage() {
  const invoices = await sql`
    SELECT i.*, 
           c.name as customer_name, 
           s.name as supplier_name
    FROM invoices i
    LEFT JOIN customers c ON i.customer_id = c.id
    LEFT JOIN suppliers s ON i.supplier_id = s.id
    ORDER BY i.created_at DESC
  `;

  const typeLabels: any = {
    sale: "بيع",
    purchase: "شراء",
    opening_stock: "أول المدة",
  };

  const statusLabels: any = {
    paid: { label: "مدفوعة", color: "bg-green-500/10 text-green-400 border border-green-500/20 text-[var(--success)]" },
    credit: { label: "آجل", color: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-[var(--warning)]" },
  };

  return (
    <div className="space-y-6">
      {/* العنوان + زر الإضافة */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">الفواتير</h1>
          <p className="text-[var(--text-secondary)] mt-1">إدارة فواتير البيع والشراء</p>
        </div>
        <Link 
          href="/admin/invoices/new" 
          className="flex items-center gap-2 bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-4 py-2.5 rounded-lg transition-colors font-medium shadow-sm w-full sm:w-auto justify-center"
        >
          <Plus size={18} />
          فاتورة جديدة
        </Link>
      </div>

      {/* الجدول */}
      {invoices.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          <FileText size={48} className="text-[var(--text-secondary)] mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-[var(--text-main)] mb-2">لا توجد فواتير حالياً</h2>
          <p className="text-[var(--text-secondary)] mb-6">اضغط على "فاتورة جديدة" لتبدأ.</p>
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border)] bg-[var(--card)]">
            <div className="relative max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
              <input 
                type="text" 
                placeholder="بحث برقم الفاتورة أو العميل..." 
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg py-2 pr-10 pl-3 text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]" 
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right min-w-[800px]">
              <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">رقم الفاتورة</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">النوع</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">العميل / المورد</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الإجمالي</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الحالة</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">التاريخ</th>
                  <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {invoices.map((inv: any) => (
                  <tr key={inv.id} className="hover:bg-[var(--background)] transition-colors">
                    <td className="p-4 text-sm font-mono text-[var(--text-main)] font-medium">#{inv.id}</td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                        inv.type === 'sale' ? 'bg-green-500/10 text-green-400 border border-green-500/20 text-[var(--success)]' :
                        inv.type === 'purchase' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[var(--primary-blue)]' :
                        'bg-purple-500/10 text-purple-400 border border-purple-500/20 text-purple-600'
                      }`}>
                        {typeLabels[inv.type]}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-[var(--text-secondary)]">
                      {inv.type === 'sale' ? (inv.customer_name || 'عميل نقدي') : 
                       inv.type === 'purchase' ? (inv.supplier_name || 'مورد نقدي') : 
                       '---'}
                    </td>
                    <td className="p-4 text-amount text-[var(--primary-blue)]">{Number(inv.total).toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${statusLabels[inv.status]?.color || 'bg-gray-50 text-gray-500'}`}>
                        {statusLabels[inv.status]?.label || inv.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-[var(--text-secondary)]">{new Date(inv.created_at).toLocaleDateString('ar-EG')}</td>
                    <td className="p-4">
                      <DeleteInvoiceButton invoiceId={inv.id} />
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