export const instant = false;

import { ArrowRight, Package } from "lucide-react";
import Link from "next/link";
import { sql } from "@/lib/db";

export default async function InventoryPage() {
  const products = await sql`
    SELECT *, (quantity * buy_price) as capital_value, (quantity * sell_price) as sell_value
    FROM products
    ORDER BY name ASC
  `;

  const totalCapital = products.reduce((sum: number, p: any) => sum + Number(p.capital_value), 0);
  const totalSell = products.reduce((sum: number, p: any) => sum + Number(p.sell_value), 0);

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/reports" className="text-gray-400 hover:text-white transition-colors"><ArrowRight size={24} /></Link>
        <div>
          <h1 className="text-2xl font-bold text-white">الجرد الحالي</h1>
          <p className="text-gray-400 text-sm">قيمة المخزون: {totalCapital.toLocaleString()} ل.س (رأس مال)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-card border border-border p-6 rounded-xl">
          <p className="text-gray-400 text-sm mb-1">قيمة المخزون (سعر الشراء)</p>
          <h3 className="text-2xl font-bold text-white">{totalCapital.toLocaleString()} ل.س</h3>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl">
          <p className="text-gray-400 text-sm mb-1">قيمة المخزون (سعر البيع)</p>
          <h3 className="text-2xl font-bold text-green-500">{totalSell.toLocaleString()} ل.س</h3>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-background/50 border-b border-border">
            <tr>
              <th className="p-4 text-gray-400">المنتج</th>
              <th className="p-4 text-gray-400">الكمية</th>
              <th className="p-4 text-gray-400">سعر الشراء</th>
              <th className="p-4 text-gray-400">القيمة الإجمالية</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: any) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="p-4 text-white">{p.name}</td>
                <td className="p-4 text-gray-400">{p.quantity}</td>
                <td className="p-4 text-gray-400">{Number(p.buy_price).toLocaleString()}</td>
                <td className="p-4 text-primary font-bold">{Number(p.capital_value).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}