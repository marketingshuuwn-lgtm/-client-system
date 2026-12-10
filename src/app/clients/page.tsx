"use client";

import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { TextField, SelectField, TextArea, Button, Badge } from "@/components/ui";

type Client = {
  id: number;
  code: string;
  name: string;
  organization: string | null;
  phone: string | null;
  email: string | null;
  firstContactDate: string | null;
  status: string;
  notes: string | null;
  updatedAt: string;
  _count?: { services: number; payments: number };
};

const STATUS_OPTIONS = ["نشط", "متوقف", "محتمل"];

const emptyForm = {
  name: "",
  organization: "",
  phone: "",
  email: "",
  firstContactDate: "",
  status: "محتمل",
  notes: "",
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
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
    fetch("/api/clients")
      .then((r) => r.json())
      .then((d: Client[]) => setClients(d))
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

  const openEdit = (c: Client) => {
    setForm({
      name: c.name,
      organization: c.organization || "",
      phone: c.phone || "",
      email: c.email || "",
      firstContactDate: c.firstContactDate || "",
      status: c.status,
      notes: c.notes || "",
    });
    setEditId(c.id);
    setError("");
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) {
      setError("اسم العميل مطلوب");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const url = editId
        ? `/api/clients/${editId}`
        : "/api/clients";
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

  const remove = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف العميل "${name}"؟\nسيتم حذف جميع الخدمات والتحصيلات المرتبطة به.`))
      return;
    await fetch(`/api/clients/${id}`, { method: "DELETE" });
    load();
  };

  const filtered = clients.filter((c) => {
    const matchesSearch =
      !search ||
      c.name.includes(search) ||
      (c.code || "").includes(search) ||
      (c.organization || "").includes(search) ||
      (c.phone || "").includes(search);
    const matchesStatus = statusFilter === "الكل" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const set = (k: keyof typeof form, v: string) =>
    setForm((p) => ({ ...p, [k]: v }));

  return (
    <>
      <PageHeader
        title="العملاء"
        subtitle={`${clients.length} عميل مسجّل`}
        action={
          <Button onClick={openCreate}>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 9v3m0 0v3m0-3h3m-3 0h-3M5 20h14a2 2 0 0 0 2-2V8l-7-5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" />
            </svg>
            عميل جديد
          </Button>
        }
      />

      <div className="p-8">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-[240px]">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالاسم أو الرمز أو الجهة أو الجوال..."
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
              <div className="w-16 h-16 mx-auto rounded-2xl bg-ink-50 flex items-center justify-center mb-3 text-ink-300">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 20h5v-2a4 4 0 0 0-3-3.87M9 20H4v-2a4 4 0 0 1 3-3.87m6-1.13a4 4 0 1 0-4-4 4 4 0 0 0 4 4z" />
                </svg>
              </div>
              <p className="text-ink-500 font-medium">لا يوجد عملاء مطابقون</p>
              <p className="text-ink-400 text-sm mt-1">ابدأ بإضافة أول عميل</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-ink-50 text-ink-600 text-xs">
                    <th className="px-4 py-3 text-right font-medium">الرمز</th>
                    <th className="px-4 py-3 text-right font-medium">اسم العميل</th>
                    <th className="px-4 py-3 text-right font-medium">الجهة</th>
                    <th className="px-4 py-3 text-right font-medium">الجوال</th>
                    <th className="px-4 py-3 text-right font-medium">البريد</th>
                    <th className="px-4 py-3 text-right font-medium">أول تواصل</th>
                    <th className="px-4 py-3 text-right font-medium">الحالة</th>
                    <th className="px-4 py-3 text-right font-medium">الخدمات</th>
                    <th className="px-4 py-3 text-right font-medium">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-ink-50/50 transition-colors">
                      <td className="px-4 py-3 text-ink-500 font-mono text-xs font-medium">
                        {c.code || `C-${String(c.id).padStart(4, "0")}`}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-ink-900">{c.name}</div>
                        {c.notes && (
                          <div className="text-xs text-ink-400 truncate max-w-[200px]">
                            {c.notes}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-ink-600">
                        {c.organization || "—"}
                      </td>
                      <td className="px-4 py-3 text-ink-600" dir="ltr">
                        {c.phone || "—"}
                      </td>
                      <td className="px-4 py-3 text-ink-600" dir="ltr">
                        {c.email || "—"}
                      </td>
                      <td className="px-4 py-3 text-ink-600">
                        {c.firstContactDate || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={c.status} />
                      </td>
                      <td className="px-4 py-3 text-ink-600">
                        {c._count?.services ?? 0} خدمة
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEdit(c)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-500 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                            title="تعديل"
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => remove(c.id, c.name)}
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

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? "تعديل بيانات العميل" : "إضافة عميل جديد"}
      >
        <div className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-100">
              {error}
            </div>
          )}
          <TextField
            label="اسم العميل"
            value={form.name}
            onChange={(v) => set("name", v)}
            required
            placeholder="مثال: محمد العتيبي"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              label="الجهة / المؤسسة"
              value={form.organization}
              onChange={(v) => set("organization", v)}
              placeholder="اسم الشركة"
            />
            <SelectField
              label="الحالة"
              value={form.status}
              onChange={(v) => set("status", v)}
              options={STATUS_OPTIONS}
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              label="رقم الجوال"
              value={form.phone}
              onChange={(v) => set("phone", v)}
              placeholder="05xxxxxxxx"
            />
            <TextField
              label="البريد الإلكتروني"
              value={form.email}
              onChange={(v) => set("email", v)}
              type="email"
              placeholder="name@example.com"
            />
          </div>
          <TextField
            label="تاريخ أول تواصل"
            value={form.firstContactDate}
            onChange={(v) => set("firstContactDate", v)}
            type="date"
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
              {saving
                ? "جارٍ الحفظ..."
                : editId
                ? "حفظ التعديلات"
                : "إضافة العميل"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
