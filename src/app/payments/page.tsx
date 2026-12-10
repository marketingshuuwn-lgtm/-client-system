"use client";

import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { TextField, SelectField, SelectFieldKV, TextArea, Button, Badge } from "@/components/ui";

type Client = { id: number; name: string };
type Service = { id: number; title: string; clientId: number; clientName: string };

type Payment = {
  id: number;
  clientId: number;
  serviceId: number;
  clientName: string;
  client?: { id: number; name: string };
  service?: { id: number; title: string };
  amountDue: number | null;
  amountPaid: number | null;
  dueDate: string | null;
  actualPaymentDate: string | null;
  paymentMethod: string;
  status: string;
  notes: string | null;
  createdAt: string;
};

const PAYMENT_METHOD_OPTIONS = ["تحويل بنكي", "نقداً", "شيك", "أخرى"];
const STATUS_OPTIONS = ["مدفوع كامل", "جزئي", "متأخر", "قادم"];

const emptyForm = {
  clientId: "",
  serviceId: "",
  amountDue: "",
  amountPaid: "",
  dueDate: "",
  actualPaymentDate: "",
  paymentMethod: "تحويل بنكي",
  status: "قادم",
  notes: "",
};

function formatCurrency(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("ar-EG", { maximumFractionDigits: 2 });
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetch("/api/payments").then((r) => r.json()),
      fetch("/api/clients").then((r) => r.json()),
      fetch("/api/services").then((r) => r.json()),
    ])
      .then(([p, c, s]: [Payment[], Client[], Service[]]) => {
        setPayments(p);
        setClients(c);
        setServices(s);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Filter services by selected client
  const availableServices = form.clientId
    ? services.filter((s) => s.clientId === Number(form.clientId))
    : services;

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (p: Payment) => {
    setForm({
      clientId: String(p.clientId),
      serviceId: String(p.serviceId),
      amountDue: p.amountDue != null ? String(p.amountDue) : "",
      amountPaid: p.amountPaid != null ? String(p.amountPaid) : "",
      dueDate: p.dueDate || "",
      actualPaymentDate: p.actualPaymentDate || "",
      paymentMethod: p.paymentMethod,
      status: p.status,
      notes: p.notes || "",
    });
    setEditId(p.id);
    setError("");
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.clientId) {
      setError("يرجى اختيار العميل");
      return;
    }
    if (!form.serviceId) {
      setError("يرجى اختيار الخدمة/العقد");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const url = editId ? `/api/payments/${editId}` : "/api/payments";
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

  const remove = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه الدفعة؟")) return;
    await fetch(`/api/payments/${id}`, { method: "DELETE" });
    load();
  };

  const filtered = payments.filter((p) => {
    const matchesSearch =
      !search ||
      p.clientName.includes(search) ||
      (p.service?.title || "").includes(search);
    const matchesStatus = statusFilter === "الكل" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const set = (k: keyof typeof form, v: string) => {
    setForm((p) => ({
      ...p,
      [k]: v,
      // reset serviceId when clientId changes
      ...(k === "clientId" ? { serviceId: "" } : {}),
    }));
  };

  // Summary
  const totalDue = payments.reduce((s, p) => s + (p.amountDue || 0), 0);
  const totalPaid = payments.reduce((s, p) => s + (p.amountPaid || 0), 0);
  const totalRemaining = totalDue - totalPaid;

  return (
    <>
      <PageHeader
        title="التحصيل"
        subtitle={`${payments.length} دفعة مسجّلة`}
        action={
          <Button
            onClick={openCreate}
            disabled={clients.length === 0 || services.length === 0}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 9v3m0 0v3m0-3h3m-3 0h-3M5 20h14a2 2 0 0 0 2-2V8l-7-5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" />
            </svg>
            دفعة جديدة
          </Button>
        }
      />

      <div className="p-8">
        {/* Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-ink-100 p-5">
            <div className="text-xs text-ink-500 mb-1">إجمالي المستحقات</div>
            <div className="text-2xl font-bold text-violet-700">
              {formatCurrency(totalDue)}
            </div>
            <div className="text-xs text-ink-400 mt-1">ريال</div>
          </div>
          <div className="bg-white rounded-2xl border border-ink-100 p-5">
            <div className="text-xs text-ink-500 mb-1">إجمالي المحصّل</div>
            <div className="text-2xl font-bold text-emerald-700">
              {formatCurrency(totalPaid)}
            </div>
            <div className="text-xs text-ink-400 mt-1">ريال</div>
          </div>
          <div className="bg-white rounded-2xl border border-ink-100 p-5">
            <div className="text-xs text-ink-500 mb-1">المتبقي للتحصيل</div>
            <div className="text-2xl font-bold text-red-700">
              {formatCurrency(totalRemaining)}
            </div>
            <div className="text-xs text-ink-400 mt-1">ريال</div>
          </div>
        </div>

        {clients.length === 0 && (
          <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
            لا يوجد عملاء بعد — أضف عميلاً وخدمة أولاً.
          </div>
        )}
        {clients.length > 0 && services.length === 0 && (
          <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
            لا توجد خدمات أو عقود بعد — أضف خدمة أولاً من صفحة الخدمات والعقود.
          </div>
        )}

        {/* Filter */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-[240px]">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالعميل أو الخدمة..."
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

        {/* Table */}
        <div className="bg-white rounded-2xl border border-ink-100 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-ink-400">جارٍ التحميل...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 flex items-center justify-center mb-3 text-red-300">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 9V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2m2 4h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2zm7-5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
                </svg>
              </div>
              <p className="text-ink-500 font-medium">لا توجد دفعات</p>
              <p className="text-ink-400 text-sm mt-1">ابدأ بتسجيل أول دفعة</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-ink-50 text-ink-600 text-xs">
                    <th className="px-4 py-3 text-right font-medium">#</th>
                    <th className="px-4 py-3 text-right font-medium">العميل</th>
                    <th className="px-4 py-3 text-right font-medium">الخدمة / العقد</th>
                    <th className="px-4 py-3 text-right font-medium">المستحق</th>
                    <th className="px-4 py-3 text-right font-medium">المدفوع</th>
                    <th className="px-4 py-3 text-right font-medium">المتبقي</th>
                    <th className="px-4 py-3 text-right font-medium">تاريخ الاستحقاق</th>
                    <th className="px-4 py-3 text-right font-medium">تاريخ الدفع</th>
                    <th className="px-4 py-3 text-right font-medium">الطريقة</th>
                    <th className="px-4 py-3 text-right font-medium">الحالة</th>
                    <th className="px-4 py-3 text-right font-medium">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filtered.map((p) => {
                    const remaining = (p.amountDue || 0) - (p.amountPaid || 0);
                    return (
                      <tr key={p.id} className="hover:bg-ink-50/50 transition-colors">
                        <td className="px-4 py-3 text-ink-400 font-mono text-xs">
                          {p.id}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink-900">
                          {p.clientName}
                        </td>
                        <td className="px-4 py-3 text-ink-600">
                          {p.service?.title || "—"}
                        </td>
                        <td className="px-4 py-3 text-ink-700 font-medium">
                          {formatCurrency(p.amountDue)}
                        </td>
                        <td className="px-4 py-3 text-emerald-700 font-medium">
                          {formatCurrency(p.amountPaid)}
                        </td>
                        <td className={`px-4 py-3 font-medium ${remaining > 0 ? "text-red-700" : "text-ink-500"}`}>
                          {formatCurrency(remaining)}
                        </td>
                        <td className="px-4 py-3 text-ink-600">
                          {p.dueDate || "—"}
                        </td>
                        <td className="px-4 py-3 text-ink-600">
                          {p.actualPaymentDate || "—"}
                        </td>
                        <td className="px-4 py-3 text-ink-600">
                          {p.paymentMethod}
                        </td>
                        <td className="px-4 py-3">
                          <Badge status={p.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEdit(p)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-500 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                              title="تعديل"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => remove(p.id)}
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
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? "تعديل الدفعة" : "تسجيل دفعة جديدة"}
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
            <SelectFieldKV
              label="الخدمة / العقد"
              value={form.serviceId}
              onChange={(v) => set("serviceId", v)}
              options={availableServices.map((s) => ({
                value: String(s.id),
                label: s.title,
              }))}
              required
              placeholder={
                form.clientId
                  ? "اختر الخدمة..."
                  : "اختر العميل أولاً"
              }
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              label="المبلغ المستحق"
              value={form.amountDue}
              onChange={(v) => set("amountDue", v)}
              type="number"
              placeholder="0"
            />
            <TextField
              label="المبلغ المدفوع"
              value={form.amountPaid}
              onChange={(v) => set("amountPaid", v)}
              type="number"
              placeholder="0"
            />
          </div>

          {/* Auto-calculated remaining */}
          {form.amountDue && form.amountPaid && (
            <div className="p-3 rounded-xl bg-brand-50 border border-brand-100 text-sm">
              <span className="text-brand-700 font-medium">
                المتبقي ={" "}
                {(Number(form.amountDue) - Number(form.amountPaid)).toLocaleString(
                  "ar-EG",
                  { maximumFractionDigits: 2 }
                )}{" "}
                ريال
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              label="تاريخ الاستحقاق"
              value={form.dueDate}
              onChange={(v) => set("dueDate", v)}
              type="date"
            />
            <TextField
              label="تاريخ الدفع الفعلي"
              value={form.actualPaymentDate}
              onChange={(v) => set("actualPaymentDate", v)}
              type="date"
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
              {saving ? "جارٍ الحفظ..." : editId ? "حفظ التعديلات" : "تسجيل"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
