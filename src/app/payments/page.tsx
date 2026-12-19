"use client";

import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import {
  TextField,
  SelectField,
  SelectFieldKV,
  TextArea,
  Button,
  Badge,
} from "@/components/ui";
import {
  getClients,
  getServices,
  getPayments,
  createPayment,
  updatePayment,
  deletePayment,
  type Client,
  type Service,
  type Payment,
} from "@/lib/store";

const STATUS_OPTIONS = ["مسددة", "بدون إيصال", "مطلوبة", "منتظرة"];

function formatCurrency(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("ar-EG", { maximumFractionDigits: 0 });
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
  const [form, setForm] = useState({
    clientId: "",
    serviceId: "",
    amount: "",
    paymentDate: "",
    status: "مسددة",
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setPayments(getPayments());
    setClients(getClients());
    setServices(getServices());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const clientServices = form.clientId
    ? services.filter((s) => s.clientId === Number(form.clientId))
    : services;

  const openCreate = () => {
    setForm({
      clientId: "",
      serviceId: "",
      amount: "",
      paymentDate: "",
      status: "مسددة",
      notes: "",
    });
    setEditId(null);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (p: Payment) => {
    setForm({
      clientId: String(p.clientId),
      serviceId: p.serviceId != null ? String(p.serviceId) : "",
      amount: String(p.amount),
      paymentDate: p.paymentDate || "",
      status: p.status,
      notes: p.notes || "",
    });
    setEditId(p.id);
    setError("");
    setModalOpen(true);
  };

  const save = () => {
    if (!form.clientId) {
      setError("اختر العميل");
      return;
    }
    if (!form.amount) {
      setError("المبلغ مطلوب");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        clientId: Number(form.clientId),
        serviceId: form.serviceId ? Number(form.serviceId) : null,
        contractId: null as number | null,
        amount: Number(form.amount),
        paymentDate: form.paymentDate || null,
        status: form.status,
        notes: form.notes || null,
      };
      if (editId) updatePayment(editId, payload);
      else createPayment(payload);
      setModalOpen(false);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ");
    } finally {
      setSaving(false);
    }
  };

  const filtered = payments.filter((p) => {
    const matchesSearch =
      !search ||
      p.clientName.includes(search) ||
      p.code.includes(search) ||
      (p.notes || "").includes(search);
    const matchesStatus = statusFilter === "الكل" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paid = payments
    .filter((p) => p.status === "مسددة" || p.status === "بدون إيصال")
    .reduce((s, p) => s + p.amount, 0);
  const required = payments
    .filter((p) => p.status === "مطلوبة")
    .reduce((s, p) => s + p.amount, 0);
  const waiting = payments
    .filter((p) => p.status === "منتظرة")
    .reduce((s, p) => s + p.amount, 0);

  return (
    <>
      <PageHeader
        title="التحصيل"
        subtitle={`${payments.length} سجل`}
        action={<Button onClick={openCreate}>دفعة جديدة</Button>}
      />

      <div className="p-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5">
            <div className="text-xs text-[#667068] mb-1">محصّل</div>
            <div className="text-2xl font-bold text-[#194c3c]">{formatCurrency(paid)}</div>
          </div>
          <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5">
            <div className="text-xs text-[#667068] mb-1">مطلوب</div>
            <div className="text-2xl font-bold text-red-700">{formatCurrency(required)}</div>
          </div>
          <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5">
            <div className="text-xs text-[#667068] mb-1">منتظَر</div>
            <div className="text-2xl font-bold text-amber-700">{formatCurrency(waiting)}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالعميل أو الملاحظة..."
            className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border border-[#dfe5dc] bg-[#fafbf7] text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-[#dfe5dc] bg-[#fafbf7] text-sm"
          >
            <option>الكل</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-[#667068]">جارٍ التحميل...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-[#667068]">لا توجد دفعات</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#eef2e9] text-[#667068] text-xs">
                    <th className="px-4 py-3 text-right">الرمز</th>
                    <th className="px-4 py-3 text-right">العميل</th>
                    <th className="px-4 py-3 text-right">الخدمة</th>
                    <th className="px-4 py-3 text-right">المبلغ</th>
                    <th className="px-4 py-3 text-right">التاريخ</th>
                    <th className="px-4 py-3 text-right">الحالة</th>
                    <th className="px-4 py-3 text-right">ملاحظة</th>
                    <th className="px-4 py-3 text-right">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dfe5dc]">
                  {filtered.map((p) => {
                    const svc = services.find((s) => s.id === p.serviceId);
                    return (
                      <tr key={p.id} className="hover:bg-[#eef2e9]/40">
                        <td className="px-4 py-3 font-mono text-xs text-[#8a9688]">{p.code}</td>
                        <td className="px-4 py-3 font-medium">{p.clientName}</td>
                        <td className="px-4 py-3 text-[#667068]">{svc?.title || "—"}</td>
                        <td className="px-4 py-3 font-medium">{formatCurrency(p.amount)}</td>
                        <td className="px-4 py-3 text-[#667068]">{p.paymentDate || "—"}</td>
                        <td className="px-4 py-3"><Badge status={p.status} /></td>
                        <td className="px-4 py-3 text-xs text-[#8a9688] max-w-[160px] truncate">{p.notes || "—"}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => openEdit(p)} className="w-8 h-8 rounded-lg text-[#667068] hover:bg-[#eef2e9]">✎</button>
                            <button
                              onClick={() => {
                                if (confirm("حذف الدفعة؟")) {
                                  deletePayment(p.id);
                                  load();
                                }
                              }}
                              className="w-8 h-8 rounded-lg text-[#667068] hover:bg-red-50 hover:text-red-600"
                            >
                              ×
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
        title={editId ? "تعديل دفعة" : "دفعة جديدة"}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
          <SelectFieldKV
            label="العميل"
            value={form.clientId}
            onChange={(v) => setForm((p) => ({ ...p, clientId: v, serviceId: "" }))}
            options={clients.map((c) => ({ value: String(c.id), label: c.name }))}
            required
            placeholder="اختر العميل..."
          />
          <SelectFieldKV
            label="الخدمة (اختياري)"
            value={form.serviceId}
            onChange={(v) => setForm((p) => ({ ...p, serviceId: v }))}
            options={clientServices.map((s) => ({
              value: String(s.id),
              label: s.title,
            }))}
            placeholder="— غير مرتبط —"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextField
              label="المبلغ"
              value={form.amount}
              onChange={(v) => setForm((p) => ({ ...p, amount: v }))}
              type="number"
              required
            />
            <TextField
              label="تاريخ الدفع"
              value={form.paymentDate}
              onChange={(v) => setForm((p) => ({ ...p, paymentDate: v }))}
              type="date"
            />
            <SelectField
              label="الحالة"
              value={form.status}
              onChange={(v) => setForm((p) => ({ ...p, status: v }))}
              options={STATUS_OPTIONS}
            />
          </div>
          <TextArea
            label="ملاحظة"
            value={form.notes}
            onChange={(v) => setForm((p) => ({ ...p, notes: v }))}
            placeholder="عربون، دفعة متممة..."
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-[#dfe5dc]">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? "جارٍ الحفظ..." : "حفظ"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
