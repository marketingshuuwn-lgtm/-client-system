"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NaqrahLogo from "./NaqrahLogo";

type NavItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
  color: string;
};

const navItems: NavItem[] = [
  {
    href: "/",
    label: "لوحة المعلومات",
    color: "text-[#194c3c] bg-[#eef2e9]",
    icon: (
      <svg
        className="w-5 h-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
      </svg>
    ),
  },
  {
    href: "/clients",
    label: "العملاء",
    color: "text-[#194c3c] bg-[#eef2e9]",
    icon: (
      <svg
        className="w-5 h-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M17 20h5v-2a4 4 0 0 0-3-3.87M9 20H4v-2a4 4 0 0 1 3-3.87m6-1.13a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm6 0a4 4 0 1 0-4-4 4 4 0 0 0 4 4z" />
      </svg>
    ),
  },
  {
    href: "/services",
    label: "الخدمات والعقود",
    color: "text-[#194c3c] bg-[#eef2e9]",
    icon: (
      <svg
        className="w-5 h-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
      </svg>
    ),
  },
  {
    href: "/payments",
    label: "التحصيل",
    color: "text-[#194c3c] bg-[#eef2e9]",
    icon: (
      <svg
        className="w-5 h-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed top-0 right-0 bottom-0 w-72 bg-[#fafbf7] border-l border-[#dfe5dc] z-30 flex flex-col">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-[#dfe5dc]">
        <div className="flex items-center gap-3">
          <NaqrahLogo size={40} />
          <div>
            <h1 className="text-lg font-bold text-[#202e28] leading-tight">
              نظام إدارة العملاء
            </h1>
            <p className="text-xs text-[#667068]">وكالة نقرة</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                active
                  ? "bg-[#194c3c] text-[#fafbf7] shadow-sm"
                  : "text-[#667068] hover:bg-[#eef2e9] hover:text-[#202e28]"
              }`}
            >
              <span
                className={`flex items-center justify-center w-9 h-9 rounded-lg ${
                  active
                    ? "bg-[#d4ef9a]/20 text-[#d4ef9a]"
                    : "text-[#667068] bg-[#eef2e9]"
                }`}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-[#dfe5dc]">
        <p className="text-xs text-[#667068] text-center">
          وكالة نقرة © 2026
        </p>
      </div>
    </aside>
  );
}
