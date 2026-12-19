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
  SouqLiBadge,
} from "@/components/ui";
import {
  getClients,
  createClient,
  updateClient,
  deleteClient,
  getReferralCount,
  type Client,
  type Contact,
} from "@/lib/store";

const STATUS_OPTIONS = ["نشط", "متوقف", "محتمل"];

type FormState = {
  name: string;
  previousName: string;
  firstContactDate: string;
  status: string;
  referredById: string;
  notes: string;
  contacts: { name: string; role: string; phone: string }[];
};

const emptyForm = (): FormState => ({
  name: "",
  previousName: "",
  firstContactDate: "",
  status: "نشط",
  referredById: "",
  notes: "",
  contacts: [{ name: "", role: "", phone: "" }],
});

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setClients(getClients());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(emptyForm());
    setEditId(null);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (c: Client) => {
    setForm({
      name: c.name,
      previousName: c.previousName || "",
      firstContactDate: c.firstContactDate || "",
      status: c.status,
      referredById: c.referredById != null ? String(c.referredById) : "",
      notes: c.notes || "",
      contacts:
        c.contacts.length > 0
          ? c.contacts.map((x) => ({
              name: x.name,
              role: x.role,
              phone: x.phone,
            }))
          : [{ name: "", role: "", phone: "" }],
    });
    setEditId(c.id);
    setError("");
    setModalOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) {
      setError("اسم العميل (الجهة) مطلوب");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const contacts: Contact[] = form.contacts
        .filter((c) => c.name.trim())
        .map((c, i) => ({
          id: -(i + 1),
          name: c.name.trim(),
          role: c.role.trim(),
          phone: c.phone.trim(),
        }));

      const payload = {
        name: form.name.trim(),
        previousName: form.previousName.trim() || null,
        firstContactDate: form.firstContactDate || null,
        status: form.status,
        referredById: form.referredById ? Number(form.referredById) : null,
        notes: form.notes.trim() || null,
        contacts,
      };

      if (editId) {
        updateClient(editId, payload);
      } else {
        createClient(payload);
      }
      setModalOpen(false);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ غير معروف");
    } finally {
      setSaving(false);
    }
  };

  const remove = (id: number, name: string) => {
    if (
      !confirm(
        `حذف العميل «${name}»؟\nسيُحذف ما يرتبط به من خدمات وتحصيل.`
      )
    )
      return;
    deleteClient(id);
    load();
  };

  const filtered = clients.filter((c) => {
    const q = search.trim();
    const inContacts = c.contacts.some(
      (x) => x.name.includes(q) || x.phone.includes(q)
    );
    const matchesSearch =
      !q ||
      c.name.includes(q) ||
      (c.previousName || "").includes(q) ||
      c.code.includes(q) ||
      inContacts;
    const matchesStatus = statusFilter === "الكل" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const referrerOptions = clients
    .filter((c) => c.id !== editId)
    .map((c) => ({ value: String(c.id), label: c.name }));

  return (
    <>
      <PageHeader
        title="العملاء"
        subtitle={`${clients.length} جهة مسجّلة`}
        action={
          <Button onClick={openCreate}>
            عميل جديد
          </Button>
        }
      />

      <div className="p-8">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالجهة أو جهة التواصل أو الرمز..."
            className="flex-1 min-w-[240px] px-4 py-2.5 rounded-xl border border-[#dfe5dc] bg-[#fafbf7] text-sm focus:outline-none focus:ring-2 focus:ring-[#194c3c]/30"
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

        <div className="space-y-3">
          {loading ? (
            <div className="p-8 text-center text-[#667068]">جارٍ التحميل...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center bg-[#fafbf7] rounded-2xl border border-[#dfe5dc]">
              <p className="text-[#667068] font-medium">لا يوجد عملاء</p>
            </div>
          ) : (
            filtered.map((c) => {
              const souq = getReferralCount(c.id);
              const referrer = c.referredById
                ? clients.find((x) => x.id === c.referredById)
                : null;
              return (
                <div
                  key={c.id}
                  className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 hover:border-[#194c3c]/25 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-[#8a9688]">{c.code}</span>
                        <h3 className="text-base font-bold text-[#202e28]">{c.name}</h3>
                        <SouqLiBadge count={souq} />
                        <Badge status={c.status} />
                      </div>
                      {c.previousName && (
                        <p className="text-xs text-[#8a9688] mb-1">
                          الاسم السابق: {c.previousName}
                        </p>
                      )}
                      <p className="text-xs text-[#667068]">
                        أول تواصل: {c.firstContactDate || "—"}
                        {referrer && (
                          <> · مُحال من: <span className="font-medium">{referrer.name}</span></>
                        )}
                      </p>
                      {c.notes && (
                        <p className="text-xs text-[#8a9688] mt-2 max-w-2xl leading-relaxed">
                          {c.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(c)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#667068] hover:bg-[#eef2e9] hover:text-[#194c3c]"
                        title="تعديل"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => remove(c.id, c.name)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#667068] hover:bg-red-50 hover:text-red-600"
                        title="حذف"
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  {c.contacts.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[#dfe5dc]">
                      <div className="text-[11px] font-semibold text-[#667068] mb-2">
                        جهات التواصل
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {c.contacts.map((p) => (
                          <div
                            key={p.id}
                            className="px-3 py-2 rounded-xl bg-[#eef2e9] border border-[#dfe5dc] text-sm"
                          >
                            <span className="font-medium text-[#202e28]">{p.name}</span>
                            {p.role && (
                              <span className="text-[#667068]"> · {p.role}</span>
                            )}
                            {p.phone && (
                              <span className="text-[#8a9688] mr-2" dir="ltr">
                                {" "}
                                {p.phone}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? "تعديل العميل" : "عميل جديد"}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>
          )}
          <TextField
            label="اسم العميل (الجهة / الاسم التجاري)"
            value={form.name}
            onChange={(v) => setForm((p) => ({ ...p, name: v }))}
            required
            placeholder="مثال: سكون كافية"
          />
          <TextField
            label="اسم سابق (إن وُجد)"
            value={form.previousName}
            onChange={(v) => setForm((p) => ({ ...p, previousName: v }))}
            placeholder="مثال: بصمة إيما"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              label="تاريخ أول تواصل"
              value={form.firstContactDate}
              onChange={(v) => setForm((p) => ({ ...p, firstContactDate: v }))}
              type="date"
            />
            <SelectField
              label="الحالة"
              value={form.status}
              onChange={(v) => setForm((p) => ({ ...p, status: v }))}
              options={STATUS_OPTIONS}
            />
          </div>
          <SelectFieldKV
            label="مُحال من (عميل آخر)"
            value={form.referredById}
            onChange={(v) => setForm((p) => ({ ...p, referredById: v }))}
            options={referrerOptions}
            placeholder="— لا يوجد —"
          />

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-[#35403a]">جهات التواصل</span>
              <button
                type="button"
                className="text-xs text-[#194c3c] font-semibold"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    contacts: [...p.contacts, { name: "", role: "", phone: "" }],
                  }))
                }
              >
                + إضافة فرد
              </button>
            </div>
            <div className="space-y-3">
              {form.contacts.map((ct, i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 md:grid-cols-3 gap-2 p-3 rounded-xl bg-[#eef2e9]/60 border border-[#dfe5dc]"
                >
                  <TextField
                    label="الاسم"
                    value={ct.name}
                    onChange={(v) => {
                      const contacts = [...form.contacts];
                      contacts[i] = { ...contacts[i], name: v };
                      setForm((p) => ({ ...p, contacts }));
                    }}
                    placeholder="أمير"
                  />
                  <TextField
                    label="المسمّى"
                    value={ct.role}
                    onChange={(v) => {
                      const contacts = [...form.contacts];
                      contacts[i] = { ...contacts[i], role: v };
                      setForm((p) => ({ ...p, contacts }));
                    }}
                    placeholder="مدير العلامة"
                  />
                  <TextField
                    label="الجوال"
                    value={ct.phone}
                    onChange={(v) => {
                      const contacts = [...form.contacts];
                      contacts[i] = { ...contacts[i], phone: v };
                      setForm((p) => ({ ...p, contacts }));
                    }}
                    placeholder="05xxxxxxxx"
                  />
                </div>
              ))}
            </div>
          </div>

          <TextArea
            label="ملاحظات"
            value={form.notes}
            onChange={(v) => setForm((p) => ({ ...p, notes: v }))}
            placeholder="متابعة أسبوعية، سياق، تفاصيل..."
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-[#dfe5dc]">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? "جارٍ الحفظ..." : editId ? "حفظ" : "إضافة"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
