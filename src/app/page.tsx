import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-md text-center space-y-8">
        
        {/* الشعار */}
        <div>
          <h1 className="text-5xl font-bold text-[var(--primary-navy)] mb-3">CR7 Store</h1>
          <p className="text-[var(--text-secondary)] text-lg">نظام إدارة المحل والمخزون</p>
        </div>

        {/* بطاقة الدخول */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-8 shadow-sm">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="text-[var(--primary-blue)]" size={32} />
          </div>
          <h2 className="text-xl font-bold text-[var(--text-main)] mb-2">مرحباً بك</h2>
          <p className="text-[var(--text-secondary)] text-sm mb-6">
            للوصول إلى لوحة التحكم، يرجى تسجيل الدخول.
          </p>
          <Link 
            href="/admin/login" 
            className="flex items-center justify-center gap-2 w-full bg-[var(--primary-blue)] hover:bg-[#1d4ed8] text-white px-6 py-3 rounded-lg font-bold transition-colors shadow-sm"
          >
            الدخول للنظام
            <ArrowLeft size={18} />
          </Link>
        </div>

        {/* الفوتر */}
        <p className="text-xs text-[var(--text-secondary)]">
          © 2026 CR7 Store. جميع الحقوق محفوظة.
        </p>
      </div>
    </div>
  );
}