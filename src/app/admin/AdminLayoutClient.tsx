"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  FileText,
  Search,
  ClipboardList,
  Users,
  Truck,
  Wallet,
  BarChart3,
  Menu,
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navGroups = [
    {
      title: "الرئيسية",
      items: [
        { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard },
        { href: "/admin/pos", label: "نقطة البيع", icon: ShoppingCart },
      ],
    },
    {
      title: "المخزون",
      items: [
        { href: "/admin/products", label: "المنتجات", icon: Package },
        { href: "/admin/categories", label: "التصنيفات", icon: Tags },
        { href: "/admin/inventory", label: "الجرد والمخزون", icon: ClipboardList },
      ],
    },
    {
      title: "المبيعات والمشتريات",
      items: [
        { href: "/admin/invoices", label: "الفواتير", icon: FileText },
        { href: "/admin/statement", label: "كشف الحساب", icon: Search },
      ],
    },
    {
      title: "الحسابات",
      items: [
        { href: "/admin/customers", label: "العملاء", icon: Users },
        { href: "/admin/suppliers", label: "الموردون", icon: Truck },
        { href: "/admin/cash", label: "الصندوق", icon: Wallet },
      ],
    },
    {
      title: "التقارير",
      items: [
        { href: "/admin/reports", label: "التقارير", icon: BarChart3 },
      ],
    },
  ];

  const currentPage = navGroups
    .flatMap((group) => group.items)
    .find((item) => item.href === pathname || (item.href !== "/admin" && pathname.startsWith(item.href)));

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-[var(--border)]">
        <h1 className="text-2xl font-bold text-[var(--primary-navy)]">CR7 Store</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">نظام إدارة المحل</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {navGroups.map((group, idx) => (
          <div key={idx}>
            <h2 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-3">
              {group.title}
            </h2>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[var(--primary-blue)] text-white"
                        : "text-[var(--text-secondary)] hover:bg-[var(--background)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-[var(--border)]">
        <LogoutButton />
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-[var(--background)]">
      <aside className="w-64 bg-[var(--card)] border-l border-[var(--border)] flex flex-col hidden md:flex">
        <SidebarContent />
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileOpen(false)} />
          <aside className="absolute top-0 right-0 h-full w-64 bg-[var(--card)] border-l border-[var(--border)] flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-[var(--card)] border-b border-[var(--border)] flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden text-[var(--text-secondary)] hover:text-[var(--text-main)]"
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[var(--text-main)]">
                {currentPage?.label || "لوحة التحكم"}
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">CR7 Store</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}