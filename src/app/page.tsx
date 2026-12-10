"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";

type Stats = {
  clients: number;
  activeClients: number;
  services: number;
  ongoingServices: number;
  paymentsCount: number;
  totalDue: number;
  totalPaid: number;
  totalRemaining: number;
  latePayments: number;
  upcomingPayments: number;
};

function formatCurrency(n: number) {
  if (!n && n !== 0) return "—";
  return n.toLocaleString("ar-EG", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setStats(d))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      label: "إجمالي العملاء",
      value: stats?.clients ?? "—",
      sub: stats ? `${stats.activeClients} عميل نشط` : "",
      color: "from-[#194c3c] to-[#143d30]",
      icon: (
        <path d="M17 20h5v-2a4 4 0 0 0-3-3.87M9 20H4v-2a4 4 0 0 1 3-3.87m6-1.13a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm6 0a4 4 0 1 0-4-4 4 4 0 0 0 4 4z" />
      ),
      href: "/clients",
    },
    {
      label: "الخدمات والعقود",
      value: stats?.services ?? "—",
      sub: stats ? `${stats.ongoingServices} جاري تنفيذه` : "",
      color: "from-[#194c3c] to-[#0f2f25]",
      icon: (
        <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
      ),
      href: "/services",
    },
    {
      label: "إجمالي المستحقات",
      value: stats ? formatCurrency(stats.totalDue) : "—",
      sub: "ريال سعودي",
      color: "from-[#194c3c] to-[#143d30]",
      icon: (
        <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
      ),
      href: "/payments",
    },
    {
      label: "المتبقي للتحصيل",
      value: stats ? formatCurrency(stats.totalRemaining) : "—",
      sub: stats ? `${stats.latePayments} متأخر · ${stats.upcomingPayments} قادم` : "",
      color: "from-[#8b3a3a] to-[#6b2a2a]",
      icon: (
        <path d="M17 9V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2m2 4h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2zm7-5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
      ),
      href: "/payments",
    },
  ];

  return (
    <>
      <PageHeader
        title="لوحة المعلومات"
        subtitle="نظرة عامة على نظام إدارة العملاء"
      />

      <div className="p-8">
        {/* Welcome banner */}
        <div className="mb-6 rounded-2xl bg-gradient-to-l from-[#194c3c] to-[#143d30] p-6 text-[#fafbf7] shadow-lg shadow-[#194c3c]/20">
          <h2 className="text-xl font-bold mb-1">
            أهلاً بك في نظام إدارة العملاء 👋
          </h2>
          <p className="text-[#d4ef9a]/90 text-sm">
            نظام متكامل لإدارة العملاء والخدمات والعقود والتحصيل — وكالة نقرة
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 rounded-2xl bg-[#fafbf7] border border-[#dfe5dc] animate-pulse"
                />
              ))
            : cards.map((c) => (
                <Link
                  key={c.label}
                  href={c.href}
                  className="group bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:shadow-lg hover:border-[#194c3c]/30 transition-all duration-200"
                >
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-white mb-3 shadow-md`}
                  >
                    <svg
                      className="w-6 h-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      {c.icon}
                    </svg>
                  </div>
                  <div className="text-2xl font-bold text-[#202e28] mb-0.5">
                    {c.value}
                  </div>
                  <div className="text-sm text-[#667068]">{c.label}</div>
                  {c.sub && (
                    <div className="text-xs text-[#8a9688] mt-1">{c.sub}</div>
                  )}
                </Link>
              ))}
        </div>

        {/* Quick actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/clients"
            className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:shadow-md hover:border-[#194c3c]/30 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#eef2e9] text-[#194c3c] flex items-center justify-center">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 9v3m0 0v3m0-3h3m-3 0h-3M5 20h14a2 2 0 0 0 2-2V8l-7-5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-[#202e28]">إضافة عميل جديد</div>
                <div className="text-xs text-[#667068]">سجّل عميلاً وابدأ متابعته</div>
              </div>
            </div>
          </Link>

          <Link
            href="/services"
            className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:shadow-md hover:border-[#194c3c]/30 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#eef2e9] text-[#194c3c] flex items-center justify-center">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-[#202e28]">تسجيل خدمة أو عقد</div>
                <div className="text-xs text-[#667068]">أضف خدمة أو عقداً لأحد العملاء</div>
              </div>
            </div>
          </Link>

          <Link
            href="/payments"
            className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:shadow-md hover:border-[#194c3c]/30 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#eef2e9] text-[#194c3c] flex items-center justify-center">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 9V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2m2 4h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2zm7-5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-[#202e28]">تسجيل دفعة</div>
                <div className="text-xs text-[#667068]">سجّل دفعة جديدة في التحصيل</div>
              </div>
            </div>
          </Link>
        </div>

        {/* System info */}
        <div className="mt-8 bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-6">
          <h3 className="font-bold text-[#202e28] mb-3">حول النظام</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-[#eef2e9]/80 border border-[#dfe5dc]">
              <div className="font-semibold text-[#194c3c] mb-1">العملاء</div>
              <p className="text-[#667068] text-xs leading-relaxed">
                إدارة بيانات العملاء، الجهات، أرقام التواصل، والحالة (نشط/متوقف/محتمل).
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#eef2e9]/80 border border-[#dfe5dc]">
              <div className="font-semibold text-[#194c3c] mb-1">الخدمات والعقود</div>
              <p className="text-[#667068] text-xs leading-relaxed">
                تسجيل الخدمات لمرة واحدة أو الاشتراكات والعقود مع تتبع المدفوعات والمدد.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#eef2e9]/80 border border-[#dfe5dc]">
              <div className="font-semibold text-[#194c3c] mb-1">التحصيل</div>
              <p className="text-[#667068] text-xs leading-relaxed">
                متابعة المستحقات والمدفوعات والمتبقي مع حالة كل دفعة (مدفوع/جزئي/متأخر/قادم).
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
