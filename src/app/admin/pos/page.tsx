"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, X } from "lucide-react";
import { createInvoice } from "@/actions/invoices";

export default function POSPage() {
  const router = useRouter();
  
  // البيانات
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  
  // الفلترة
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // السلة
  const [cart, setCart] = useState<{ product: any; quantity: number }[]>([]);
  
  // بيانات الدفع
  const [paymentType, setPaymentType] = useState<"cash" | "credit">("cash");
  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // جلب البيانات
  useEffect(() => {
    fetch("/api/products/all").then(res => res.json()).then(data => setProducts(data.products || []));
    fetch("/api/categories/all").then(res => res.json()).then(data => setCategories(data.categories || []));
    fetch("/api/customers/all").then(res => res.json()).then(data => setCustomers(data.customers || []));
  }, []);

  // فلترة المنتجات
  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory ? p.category_id === activeCategory : true;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // إضافة للسلة
  const addToCart = (product: any) => {
    if (product.quantity <= 0) return;
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.quantity) return;
      setCart(cart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  // تعديل الكمية
  const updateQuantity = (productId: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        if (newQty > item.product.quantity) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  // إزالة من السلة
  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  // الحساب
  const subtotal = cart.reduce((sum, item) => sum + (Number(item.product.sell_price) * item.quantity), 0);
  const total = subtotal - discount;

  // إتمام البيع
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    setError("");
    setSuccess("");

    const result = await createInvoice({
      type: "sale",
      customer_id: customerId ? Number(customerId) : null,
      supplier_id: null,
      payment_type: paymentType,
      discount: discount,
      items: cart.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity,
        price: Number(item.product.sell_price),
      })),
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      setCart([]);
      setDiscount(0);
      setCustomerId("");
      setSuccess("تم إتمام البيع بنجاح! ✅");
      setTimeout(() => setSuccess(""), 3000);
      router.refresh();
      // إعادة جلب المنتجات لتحديث الكميات
      fetch("/api/products/all").then(res => res.json()).then(data => setProducts(data.products || []));
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-4">
      
      {/* 1. قائمة التصنيفات */}
      <div className="w-full md:w-48 bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto shrink-0">
        <button 
          onClick={() => setActiveCategory(null)} 
          className={`shrink-0 text-center md:text-right px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!activeCategory ? 'bg-[var(--primary-blue)] text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--background)]'}`}
        >
          الكل
        </button>
        {categories.map(cat => (
          <button 
            key={cat.id} 
            onClick={() => setActiveCategory(cat.id)} 
            className={`shrink-0 text-center md:text-right px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeCategory === cat.id ? 'bg-[var(--primary-blue)] text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--background)]'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* 2. شبكة المنتجات */}
      <div className="flex-1 bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 flex flex-col overflow-hidden">
        <div className="relative mb-4">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
          <input 
            type="text" 
            placeholder="بحث عن منتج..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg py-2.5 pr-10 pl-3 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)]" 
          />
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 auto-rows-max">
          {filteredProducts.map(p => (
            <button 
              key={p.id} 
              onClick={() => addToCart(p)} 
              disabled={p.quantity <= 0}
              className="bg-[var(--background)] border border-[var(--border)] p-3 rounded-xl text-right hover:border-[var(--primary-blue)] hover:shadow-sm transition-all flex flex-col justify-between min-h-[100px] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="font-bold text-[var(--text-main)] text-sm line-clamp-2">{p.name}</span>
              <div className="flex justify-between items-end mt-2">
                <span className="text-[var(--primary-blue)] font-bold text-sm">{Number(p.sell_price).toLocaleString()}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-md font-bold ${p.quantity > p.min_quantity ? 'bg-green-500/10 text-green-400 border border-green-500/20 text-[var(--success)]' : 'bg-red-500/10 text-red-400 border border-red-500/20 text-[var(--danger)]'}`}>
                  {p.quantity}
                </span>
              </div>
            </button>
          ))}
          {filteredProducts.length === 0 && (
            <p className="col-span-full text-center text-[var(--text-secondary)] py-10">لا توجد منتجات مطابقة.</p>
          )}
        </div>
      </div>

      {/* 3. سلة الطلب */}
      <div className="w-full md:w-80 bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 flex flex-col shrink-0">
        <div className="flex items-center gap-2 mb-4 border-b border-[var(--border)] pb-3">
          <ShoppingCart className="text-[var(--primary-blue)]" size={20} />
          <h2 className="font-bold text-[var(--text-main)]">سلة الطلب</h2>
          <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[var(--primary-blue)] px-2 py-0.5 rounded-full text-xs mr-auto font-bold">{cart.length}</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 mb-4 pr-1">
          {cart.length === 0 ? (
            <div className="text-center py-10">
              <ShoppingCart className="mx-auto text-[var(--border)] mb-2" size={40} />
              <p className="text-[var(--text-secondary)] text-sm">السلة فارغة</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="flex items-center justify-between bg-[var(--background)] p-2.5 rounded-lg">
                <div className="flex-1 min-w-0 ml-2">
                  <p className="text-[var(--text-main)] text-sm font-medium truncate">{item.product.name}</p>
                  <p className="text-[var(--text-secondary)] text-xs">{Number(item.product.sell_price).toLocaleString()} ل.س</p>
                </div>
                <div className="flex items-center gap-1 bg-[var(--card)] border border-[var(--border)] rounded-md px-1 py-0.5">
                  <button onClick={() => updateQuantity(item.product.id, -1)} className="text-[var(--text-secondary)] hover:text-[var(--text-main)] p-1"><Minus size={14} /></button>
                  <span className="text-[var(--text-main)] text-sm w-5 text-center font-bold">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product.id, 1)} className="text-[var(--text-secondary)] hover:text-[var(--text-main)] p-1"><Plus size={14} /></button>
                </div>
                <button onClick={() => removeFromCart(item.product.id)} className="text-[var(--danger)] hover:text-red-700 p-1 mr-1"><X size={16} /></button>
              </div>
            ))
          )}
        </div>

        {/* الدفع */}
        <div className="border-t border-[var(--border)] pt-3 space-y-3">
          {error && <p className="text-[var(--danger)] text-xs bg-red-500/10 text-red-400 border border-red-500/20 p-2 rounded">{error}</p>}
          {success && <p className="text-[var(--success)] text-xs bg-green-500/10 text-green-400 border border-green-500/20 p-2 rounded">{success}</p>}
          
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setPaymentType("cash")} 
              className={`py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-1 ${paymentType === "cash" ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--background)] text-[var(--text-secondary)] border border-[var(--border)]"}`}
            >
              <Banknote size={16} /> نقدي
            </button>
            <button 
              onClick={() => setPaymentType("credit")} 
              className={`py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-1 ${paymentType === "credit" ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--background)] text-[var(--text-secondary)] border border-[var(--border)]"}`}
            >
              <CreditCard size={16} /> آجل
            </button>
          </div>

          {paymentType === "credit" && (
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-2 py-2 text-[var(--text-main)] text-sm focus:outline-none focus:border-[var(--primary-blue)]">
              <option value="">اختر العميل...</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}

          <div className="flex justify-between items-center text-sm">
            <span className="text-[var(--text-secondary)]">الخصم</span>
            <input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-24 bg-[var(--background)] border border-[var(--border)] rounded-lg px-2 py-1 text-[var(--text-main)] text-sm text-left focus:outline-none focus:border-[var(--primary-blue)]" />
          </div>

          <div className="flex justify-between items-center text-lg font-bold pt-2 border-t border-[var(--border)]">
            <span className="text-[var(--text-main)]">الإجمالي</span>
            <span className="text-[var(--primary-blue)]">{total.toLocaleString()} ل.س</span>
          </div>

          <button 
            onClick={handleCheckout} 
            disabled={loading || cart.length === 0} 
            className="w-full bg-[var(--success)] hover:bg-green-700 text-white py-3 rounded-lg font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? "جاري الحفظ..." : "إتمام البيع"}
          </button>
        </div>
      </div>
    </div>
  );
}