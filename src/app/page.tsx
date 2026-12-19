"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { getDashboardStats } from "@/lib/store";

type Stats = ReturnType<typeof getDashboardStats>;

function formatCurrency(n: number) {
  if (!n && n !== 0) return "—";
  return n.toLocaleString("ar-EG", { maximumFractionDigits: 0 });
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    setStats(getDashboardStats());
  }, []);

  const cards = [
    {
      label: "العملاء",
      value: stats?.clients ?? "—",
      sub: stats ? `${stats.activeClients} نشط` : "",
      href: "/clients",
    },
    {
      label: "الخدمات",
      value: stats?.services ?? "—",
      sub: stats ? `${stats.ongoingServices} جاري` : "",
      href: "/services",
    },
    {
      label: "المحصّل",
      value: stats ? formatCurrency(stats.totalPaid) : "—",
      sub: "ريال",
      href: "/payments",
    },
    {
      label: "مطلوب تحصيله",
      value: stats ? formatCurrency(stats.totalRequired) : "—",
      sub: stats ? `${stats.requiredCount} دفعة` : "",
      href: "/payments",
    },
  ];

  return (
    <>
      <PageHeader title="لوحة المتابعة" subtitle="أين وصلنا — نظرة سريعة" />
      <div className="p-8">
        <div className="mb-6 rounded-2xl bg-gradient-to-l from-[#194c3c] to-[#143d30] p-6 text-[#fafbf7]">
          <h2 className="text-xl font-bold mb-1">سجل التشغيل</h2>
          <p className="text-[#d4ef9a]/90 text-sm">
            تابع العملاء والخدمات والتحصيل — وكالة نقرة
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:shadow-md hover:border-[#194c3c]/30 transition-all"
            >
              <div className="text-2xl font-bold text-[#202e28] mb-0.5">{c.value}</div>
              <div className="text-sm text-[#667068]">{c.label}</div>
              {c.sub && <div className="text-xs text-[#8a9688] mt-1">{c.sub}</div>}
            </Link>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/clients" className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:border-[#194c3c]/30 transition-all">
            <div className="font-semibold text-[#202e28]">العملاء</div>
            <div className="text-xs text-[#667068] mt-1">الجهات وجهات التواصل وشارة سوق لي</div>
          </Link>
          <Link href="/services" className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:border-[#194c3c]/30 transition-all">
            <div className="font-semibold text-[#202e28]">الخدمات والعقود</div>
            <div className="text-xs text-[#667068] mt-1">كل خدمة بسجلها وتاريخ مخرجها</div>
          </Link>
          <Link href="/payments" className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:border-[#194c3c]/30 transition-all">
            <div className="font-semibold text-[#202e28]">التحصيل</div>
            <div className="text-xs text-[#667068] mt-1">مسددة · بدون إيصال · مطلوبة · منتظرة</div>
          </Link>
        </div>
      </div>
    </>
  );
}
