export const instant = false;

import { Tags } from "lucide-react";
import { sql } from "@/lib/db";
import CategoryForm from "@/components/admin/CategoryForm";
import DeleteCategoryButton from "@/components/admin/DeleteCategoryButton";

export default async function AdminCategoriesPage() {
  const categories = await sql`
    SELECT c.*, COUNT(p.id) as product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name ASC
  `;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* العنوان */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">التصنيفات</h1>
        <p className="text-[var(--text-secondary)] mt-1">إدارة تصنيفات المنتجات</p>
      </div>

      {/* نموذج الإضافة */}
      <CategoryForm />

      {/* جدول التصنيفات */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-right">
          <thead className="bg-[var(--background)] border-b border-[var(--border)]">
            <tr>
              <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">اسم التصنيف</th>
              <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">عدد المنتجات</th>
              <th className="p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-8 text-center text-[var(--text-secondary)]">
                  لا توجد تصنيفات بعد. أضف تصنيفاً جديداً من الأعلى.
                </td>
              </tr>
            ) : (
              categories.map((cat: any) => (
                <tr key={cat.id} className="hover:bg-[var(--background)] transition-colors">
                  <td className="p-4 text-sm font-medium text-[var(--text-main)]">{cat.name}</td>
                  <td className="p-4 text-sm text-[var(--text-secondary)]">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[var(--primary-blue)]">
                      {cat.product_count} منتج
                    </span>
                  </td>
                  <td className="p-4">
                    <DeleteCategoryButton categoryId={cat.id} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}