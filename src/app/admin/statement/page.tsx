"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, User, Truck } from "lucide-react";

export default function StatementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [type, setType] = useState<"customer" | "supplier">("customer");
  const [customers, setCustomers] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/customers/all").then(res => res.json()).then(data => setCustomers(data.customers || []));
    fetch("/api/suppliers/all").then(res => res.json()).then(data => setSuppliers(data.suppliers || []));
  }, []);

  const filteredList = type === "customer" 
    ? customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">كشف حساب</h1>
        <p className="text-[var(--text-secondary)] mt-1">ابحث عن عميل أو مورد لعرض كشف حسابه</p>
      </div>

      {/* اختيار النوع */}
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => { setType("customer"); setSearchTerm(""); }} 
          className={`py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border ${
            type === "customer" 
              ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)] shadow-sm" 
              : "bg-[var(--card)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--primary-blue)]"
          }`}
        >
          <User size={18} /> العملاء
        </button>
        <button 
          onClick={() => { setType("supplier"); setSearchTerm(""); }} 
          className={`py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border ${
            type === "supplier" 
              ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)] shadow-sm" 
              : "bg-[var(--card)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--primary-blue)]"
          }`}
        >
          <Truck size={18} /> الموردون
        </button>
      </div>

      {/* مربع البحث */}
      <div className="relative">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={20} />
        <input
          type="text"
          placeholder={`ابحث عن اسم ${type === "customer" ? "العميل" : "المورد"}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[var(--card)] border border-[var(--border)] rounded-xl py-4 pr-12 pl-4 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary-blue)] focus:ring-1 focus:ring-[var(--primary-blue)] shadow-sm"
        />
      </div>

      {/* النتائج */}
      <div className="space-y-2">
        {filteredList.length === 0 ? (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
            <p className="text-[var(--text-secondary)]">لا توجد نتائج مطابقة.</p>
          </div>
        ) : (
          filteredList.map((item: any) => (
            <Link 
              key={item.id} 
              href={`/admin/${type === "customer" ? "customers" : "suppliers"}/${item.id}`}
              className="flex items-center justify-between bg-[var(--card)] border border-[var(--border)] p-4 rounded-xl hover:border-[var(--primary-blue)] hover:shadow-sm transition-all"
            >
              <div>
                <h3 className="text-[var(--text-main)] font-bold">{item.name}</h3>
                <p className="text-[var(--text-secondary)] text-sm mt-0.5">{item.phone || 'لا يوجد رقم'}</p>
              </div>
              <div className="text-left">
                <p className="text-xs text-[var(--text-secondary)] mb-1">الرصيد</p>
                <span className={`font-bold ${Number(item.balance) > 0 ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>
                  {Number(item.balance).toLocaleString()} ل.س
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}