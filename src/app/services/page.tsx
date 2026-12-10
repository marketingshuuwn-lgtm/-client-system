"use client";

import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { TextField, SelectField, SelectFieldKV, TextArea, Button, Badge } from "@/components/ui";

type Client = { id: number; name: string };

type Service = {
  id: number;
  clientId: number;
  clientName: string;
  client?: { id: number; name: string };
  recordType: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  durationMonths: number | null;
  totalValue: number | null;
  paymentMethod: string;
  expectedPayments: number | null;
  status: string;
  description: string | null;
  notes: string | null;
  createdAt: string;
  _count?: { payments: number };
};

const TYPE_OPTIONS = ["خدمة لمرة واحدة", "عقد / اشتراك"];
const PAYMENT_METHOD_OPTIONS = ["مرة واحدة", "شهري", "ربع سنوي", "حسب الإنجاز"];
const STATUS_OPTIONS = ["جاري", "مكتمل", "منتهي", "ملغي", "متوقف"];

const emptyForm = {
  clientId: "",
  recordType: "خدمة لمرة واحدة",
  title: "",
  startDate: "",
  endDate: "",
  durationMonths: "",
  totalValue: "",
  paymentMethod: "مرة واحدة",
  expectedPayments: "",
  status: "جاري",
  description: "",
  notes: "",
};

function formatCurrency(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("ar-EG", { maximumFractionDigits: 2 });
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("الكل");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetch("/api/services").then((r) => r.json()),
      fetch("/api/clients").then((r) => r.json()),
    ])
      .then(([s, c]: [Service[], Client[]]) => {
        setServices(s);
        setClients(c);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (s: Service) => {
    setForm({
      clientId: String(s.clientId),
      recordType: s.recordType,
      title: s.title,
      startDate: s.startDate || "",
      endDate: s.endDate || "",
      durationMonths: s.durationMonths ? String(s.durationMonths) : "",
      totalValue: s.totalValue != null ? String(s.totalValue) : "",
      paymentMethod: s.paymentMethod,
      expectedPayments: s.expectedPayments ? String(s.expectedPayments) : "",
      status: s.status,
      description: s.description || "",
      notes: s.notes || "",
    });
    setEditId(s.id);
    setError("");
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.clientId) {
      setError("يرجى اختيار العميل");
      return;
    }
    if (!form.title.trim()) {
      setError("عنوان الخدمة/العقد مطلوب");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const url = editId ? `/api/services/${editId}` : "/api/services";
      const method = editId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "فشل الحفظ");
      }
      setModalOpen(false);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ غير معروف");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number, title: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${title}"؟`)) return;
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    load();
  };

  const filtered = services.filter((s) => {
    const matchesSearch =
      !search ||
      s.title.includes(search) ||
      s.clientName.includes(search);
    const matchesType = typeFilter === "الكل" || s.recordType === typeFilter;
    const matchesStatus = statusFilter === "الكل" || s.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const set = (k: keyof typeof form, v: string) =>
    setForm((p) => ({ ...p, [k]: v }));

  return (
    <>
      <PageHeader
        title="الخدمات والعقود"
        subtitle={`${services.length} سجل مسجّل`}
        action={
          <Button onClick={openCreate} disabled={clients.length === 0}>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 9v3m0 0v3m0-3h3m-3 0h-3M5 20h14a2 2 0 0 0 2-2V8l-7-5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" />
            </svg>
            سجل جديد
          </Button>
        }
      />

      <div className="p-8">
        {clients.length === 0 && (
          <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
            لا يوجد عملاء بعد — أضف عميلاً أولاً من صفحة العملاء حتى تتمكن من
            تسجيل الخدمات والعقود.
          </div>
        )}

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-[240px]">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالعنوان أو اسم العميل..."
              className="w-full px-4 py-2.5 pr-10 rounded-xl border border-ink-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            />
            <svg
              className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" />
            </svg>
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-ink-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          >
            <option>الكل</option>
            {TYPE_OPTIONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-ink-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          >
            <option>الكل</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-2xl border border-ink-100 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-ink-400">جارٍ التحميل...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 flex items-center justify-center mb-3 text-emerald-300">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
                </svg>
              </div>
              <p className="text-ink-500 font-medium">لا توجد سجلات</p>
              <p className="text-ink-400 text-sm mt-1">ابدأ بإضافة خدمة أو عقد جديد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-ink-50 text-ink-600 text-xs">
                    <th className="px-4 py-3 text-right font-medium">#</th>
                    <th className="px-4 py-3 text-right font-medium">العنوان</th>
                    <th className="px-4 py-3 text-right font-medium">العميل</th>
                    <th className="px-4 py-3 text-right font-medium">النوع</th>
                    <th className="px-4 py-3 text-right font-medium">المدة</th>
                    <th className="px-4 py-3 text-right font-medium">القيمة</th>
                    <th className="px-4 py-3 text-right font-medium">طريقة الدفع</th>
                    <th className="px-4 py-3 text-right font-medium">الحالة</th>
                    <th className="px-4 py-3 text-right font-medium">التحصيلات</th>
                    <th className="px-4 py-3 text-right font-medium">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-ink-50/50 transition-colors">
                      <td className="px-4 py-3 text-ink-400 font-mono text-xs">
                        {s.id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-ink-900">{s.title}</div>
                        {s.description && (
                          <div className="text-xs text-ink-400 truncate max-w-[200px]">
                            {s.description}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-ink-600">{s.clientName}</td>
                      <td className="px-4 py-3 text-ink-600">{s.recordType}</td>
                      <td className="px-4 py-3 text-ink-600">
                        {s.durationMonths ? `${s.durationMonths} شهر` : "—"}
                      </td>
                      <td className="px-4 py-3 text-ink-600">
                        {formatCurrency(s.totalValue)}
                      </td>
                      <td className="px-4 py-3 text-ink-600">{s.paymentMethod}</td>
                      <td className="px-4 py-3">
                        <Badge status={s.status} />
                      </td>
                      <td className="px-4 py-3 text-ink-600">
                        {s._count?.payments ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEdit(s)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-500 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                            title="تعديل"
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => remove(s.id, s.title)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                            title="حذف"
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? "تعديل السجل" : "إضافة سجل جديد"}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-100">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectFieldKV
              label="العميل"
              value={form.clientId}
              onChange={(v) => set("clientId", v)}
              options={clients.map((c) => ({
                value: String(c.id),
                label: c.name,
              }))}
              required
              placeholder="اختر العميل..."
            />
            <SelectField
              label="نوع السجل"
              value={form.recordType}
              onChange={(v) => set("recordType", v)}
              options={TYPE_OPTIONS}
              required
            />
          </div>

          <TextField
            label="عنوان الخدمة أو العقد"
            value={form.title}
            onChange={(v) => set("title", v)}
            required
            placeholder="مثال: استشارة تقنية / عقد صيانة سنوي"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              label="تاريخ البداية"
              value={form.startDate}
              onChange={(v) => set("startDate", v)}
              type="date"
            />
            <TextField
              label="تاريخ النهاية"
              value={form.endDate}
              onChange={(v) => set("endDate", v)}
              type="date"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextField
              label="المدة (بالأشهر)"
              value={form.durationMonths}
              onChange={(v) => set("durationMonths", v)}
              type="number"
              placeholder="12"
            />
            <TextField
              label="القيمة الإجمالية"
              value={form.totalValue}
              onChange={(v) => set("totalValue", v)}
              type="number"
              placeholder="0"
            />
            <TextField
              label="عدد الدفعات المتوقعة"
              value={form.expectedPayments}
              onChange={(v) => set("expectedPayments", v)}
              type="number"
              placeholder="1"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectField
              label="طريقة الدفع"
              value={form.paymentMethod}
              onChange={(v) => set("paymentMethod", v)}
              options={PAYMENT_METHOD_OPTIONS}
            />
            <SelectField
              label="الحالة"
              value={form.status}
              onChange={(v) => set("status", v)}
              options={STATUS_OPTIONS}
            />
          </div>

          <TextArea
            label="وصف مختصر"
            value={form.description}
            onChange={(v) => set("description", v)}
            placeholder="وصف موجز للخدمة أو العقد..."
          />

          <TextArea
            label="ملاحظات"
            value={form.notes}
            onChange={(v) => set("notes", v)}
            placeholder="ملاحظات إضافية..."
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-ink-100">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? "جارٍ الحفظ..." : editId ? "حفظ التعديلات" : "إضافة"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
