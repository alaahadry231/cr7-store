import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md text-center space-y-8">
        <div>
          <h1 className="text-5xl font-bold text-blue-900 mb-3">CR7 Store</h1>
          <p className="text-slate-500 text-lg">نظام إدارة المحل والمخزون</p>
        </div>
        <div className="bg-[var(--card)] border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="w-16 h-16 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="text-blue-600" size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">مرحباً بك</h2>
          <p className="text-slate-500 text-sm mb-6">للدخول إلى لوحة التحكم، يرجى تسجيل الدخول.</p>
          <Link href="/admin/login" className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold transition-colors shadow-sm">
            الدخول للنظام
            <ArrowLeft size={18} />
          </Link>
        </div>
        <p className="text-xs text-slate-400">© 2026 CR7 Store. جميع الحقوق محفوظة.</p>
      </div>
    </div>
  );
}