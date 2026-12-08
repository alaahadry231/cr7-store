"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Plus, Trash2, Save, Calculator, FileText, Package } from "lucide-react";
import { createInvoice } from "@/actions/invoices";

export default function NewInvoicePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [type, setType] = useState<"sale" | "purchase" | "opening_stock">("sale");
  const [paymentType, setPaymentType] = useState<"cash" | "credit">("cash");
  const [customerId, setCustomerId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [discount, setDiscount] = useState(0);
  
  const [products, setProducts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  
  const [items, setItems] = useState<{ product_id: number; quantity: number; price: number }[]>([]);

  useEffect(() => {
    fetch("/api/products/all").then(res => res.json()).then(data => setProducts(data.products || []));
    fetch("/api/customers/all").then(res => res.json()).then(data => setCustomers(data.customers || []));
    fetch("/api/suppliers/all").then(res => res.json()).then(data => setSuppliers(data.suppliers || []));
  }, []);

  const addItem = () => {
    setItems([...items, { product_id: 0, quantity: 1, price: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: number) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    
    if (field === "product_id") {
      const product = products.find(p => p.id === value);
      if (product) {
        if (type === "opening_stock") {
          newItems[index].price = Number(product.buy_price);
        } else {
          newItems[index].price = type === "sale" ? Number(product.sell_price) : Number(product.buy_price);
        }
      }
    }
    setItems(newItems);
  };

  const total = items.reduce((sum, item) => sum + (item.quantity * item.price), 0) - discount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (items.length === 0) {
      setError("يجب إضافة منتج واحد على الأقل");
      setLoading(false);
      return;
    }

    for (const item of items) {
      if (item.product_id === 0) {
        setError("يجب اختيار منتج لكل سطر");
        setLoading(false);
        return;
      }
    }

    const result = await createInvoice({
      type,
      customer_id: customerId ? Number(customerId) : null,
      supplier_id: supplierId ? Number(supplierId) : null,
      payment_type: paymentType,
      discount,
      items,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/invoices");
      router.refresh();
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* الهيدر */}
      <div className="flex items-center gap-3">
        <Link href="/admin/invoices" className="text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors p-2 hover:bg-[var(--card)] rounded-lg">
          <ArrowRight size={20} />
        </Link>
        <div>
          <h1 className="text-amount-lg text-[var(--text-main)]">إنشاء فاتورة جديدة</h1>
          <p className="text-sm text-[var(--text-secondary)]">أدخل تفاصيل الفاتورة والمنتجات</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-500/10 text-red-400 border border-red-500/20 border border-red-200 text-[var(--danger)] p-3 rounded-lg text-sm">{error}</div>
        )}

        {/* البطاقة 1: معلومات الفاتورة */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[var(--border)]">
            <FileText className="text-[var(--primary-blue)]" size={20} />
            <h2 className="text-lg font-bold text-[var(--text-main)]">معلومات الفاتورة</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-main)] mb-2">نوع الفاتورة</label>
              <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]">
                <option value="sale">بيع</option>
                <option value="purchase">شراء</option>
                <option value="opening_stock">بضاعة أول المدة</option>
              </select>
            </div>

            {type !== "opening_stock" && (
              <div>
                <label className="block text-sm font-medium text-[var(--text-main)] mb-2">طريقة الدفع</label>
                <select value={paymentType} onChange={(e) => setPaymentType(e.target.value as any)} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]">
                  <option value="cash">نقدي</option>
                  <option value="credit">آجل</option>
                </select>
              </div>
            )}

            {type === "sale" && (
              <div>
                <label className="block text-sm font-medium text-[var(--text-main)] mb-2">العميل (اختياري)</label>
                <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]">
                  <option value="">عميل نقدي</option>
                  {customers.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            )}

            {type === "purchase" && (
              <div>
                <label className="block text-sm font-medium text-[var(--text-main)] mb-2">المورد (اختياري)</label>
                <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]">
                  <option value="">مورد نقدي</option>
                  {suppliers.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* البطاقة 2: المنتجات */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Package className="text-[var(--primary-blue)]" size={20} />
              <h2 className="text-lg font-bold text-[var(--text-main)]">المنتجات</h2>
            </div>
            <button type="button" onClick={addItem} className="flex items-center gap-1.5 text-sm text-[var(--primary-blue)] hover:text-[#1d4ed8] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-lg transition-colors">
              <Plus size={16} /> إضافة منتج
            </button>
          </div>

          {items.length === 0 ? (
            <p className="text-[var(--text-secondary)] text-center py-6 text-sm">لم يتم إضافة أي منتج بعد.</p>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2 px-2 text-xs text-[var(--text-secondary)] font-semibold uppercase tracking-wider">
                <div className="col-span-6">المنتج</div>
                <div className="col-span-2 text-center">الكمية</div>
                <div className="col-span-2 text-center">السعر</div>
                <div className="col-span-2"></div>
              </div>

              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-center bg-[var(--background)] p-2 rounded-lg">
                  <div className="col-span-6">
                    <select value={item.product_id} onChange={(e) => updateItem(index, "product_id", Number(e.target.value))} className="w-full bg-[var(--card)] border border-[var(--border)] rounded-lg px-2 py-2 text-[var(--text-main)] text-sm focus:outline-none focus:border-[var(--primary-blue)]">
                      <option value={0}>اختر منتج</option>
                      {products.map((p: any) => <option key={p.id} value={p.id}>{p.name} (متوفر: {p.quantity})</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <input type="number" placeholder="الكمية" value={item.quantity} onChange={(e) => updateItem(index, "quantity", Number(e.target.value))} className="w-full bg-[var(--card)] border border-[var(--border)] rounded-lg px-2 py-2 text-[var(--text-main)] text-sm focus:outline-none focus:border-[var(--primary-blue)] text-center" min="1" />
                  </div>
                  <div className="col-span-2">
                    <input type="number" placeholder="السعر" value={item.price} onChange={(e) => updateItem(index, "price", Number(e.target.value))} className="w-full bg-[var(--card)] border border-[var(--border)] rounded-lg px-2 py-2 text-[var(--text-main)] text-sm focus:outline-none focus:border-[var(--primary-blue)] text-center" min="0" />
                  </div>
                  <div className="col-span-2 flex items-center justify-end">
                    <button type="button" onClick={() => removeItem(index)} className="text-[var(--danger)] hover:text-red-700 p-2 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* البطاقة 3: الحسابات */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[var(--border)]">
            <Calculator className="text-[var(--primary-blue)]" size={20} />
            <h2 className="text-lg font-bold text-[var(--text-main)]">الحسابات</h2>
          </div>

          <div className="space-y-3 max-w-sm mr-auto">
            <div className="flex justify-between items-center text-sm">
              <span className="text-[var(--text-secondary)]">المجموع الفرعي</span>
              <span className="text-[var(--text-main)] font-medium">{(total + discount).toLocaleString()} ل.س</span>
            </div>
            
            <div className="flex justify-between items-center text-sm">
              <span className="text-[var(--text-secondary)]">الخصم</span>
              <input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-24 bg-[var(--background)] border border-[var(--border)] rounded-lg px-2 py-1 text-[var(--text-main)] text-sm text-left focus:outline-none focus:border-[var(--primary-blue)]" />
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-[var(--border)] text-lg font-bold">
              <span className="text-[var(--text-main)]">الإجمالي</span>
              <span className="text-[var(--primary-blue)]">{total.toLocaleString()} ل.س</span>
            </div>
          </div>
        </div>

        {/* الأزرار */}
        <div className="flex items-center justify-end gap-3">
          <Link href="/admin/invoices" className="px-5 py-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--background)] transition-colors font-medium">
            إلغاء
          </Link>
          <button type="submit" disabled={loading} className="flex items-center gap-2 bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-6 py-2.5 rounded-lg font-bold transition-colors disabled:opacity-50 shadow-sm">
            <Save size={18} />
            {loading ? "جاري الحفظ..." : "حفظ الفاتورة"}
          </button>
        </div>
      </form>
    </div>
  );
}