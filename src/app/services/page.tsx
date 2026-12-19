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
  getContracts,
  createService,
  updateService,
  deleteService,
  createContract,
  updateContract,
  deleteContract,
  type Client,
  type Service,
  type Contract,
} from "@/lib/store";

const SERVICE_STATUS = ["جاري", "مكتمل", "متوقف", "ملغي"];
const CONTRACT_STATUS = ["جاري", "مكتمل", "منتهي", "متوقف", "ملغي"];

function formatCurrency(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("ar-EG", { maximumFractionDigits: 0 });
}

export default function ServicesPage() {
  const [tab, setTab] = useState<"services" | "contracts">("services");
  const [services, setServices] = useState<Service[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [svcForm, setSvcForm] = useState({
    clientId: "",
    title: "",
    amount: "",
    deliveryDate: "",
    status: "جاري",
    notes: "",
  });

  const [ctForm, setCtForm] = useState({
    clientId: "",
    title: "",
    amount: "",
    startDate: "",
    endDate: "",
    status: "جاري",
    notes: "",
  });

  const load = useCallback(() => {
    setLoading(true);
    setServices(getServices());
    setContracts(getContracts());
    setClients(getClients());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditId(null);
    setError("");
    if (tab === "services") {
      setSvcForm({
        clientId: "",
        title: "",
        amount: "",
        deliveryDate: "",
        status: "جاري",
        notes: "",
      });
    } else {
      setCtForm({
        clientId: "",
        title: "",
        amount: "",
        startDate: "",
        endDate: "",
        status: "جاري",
        notes: "",
      });
    }
    setModalOpen(true);
  };

  const openEditService = (s: Service) => {
    setTab("services");
    setEditId(s.id);
    setSvcForm({
      clientId: String(s.clientId),
      title: s.title,
      amount: s.amount != null ? String(s.amount) : "",
      deliveryDate: s.deliveryDate || "",
      status: s.status,
      notes: s.notes || "",
    });
    setError("");
    setModalOpen(true);
  };

  const openEditContract = (c: Contract) => {
    setTab("contracts");
    setEditId(c.id);
    setCtForm({
      clientId: String(c.clientId),
      title: c.title,
      amount: c.amount != null ? String(c.amount) : "",
      startDate: c.startDate || "",
      endDate: c.endDate || "",
      status: c.status,
      notes: c.notes || "",
    });
    setError("");
    setModalOpen(true);
  };

  const save = () => {
    setSaving(true);
    setError("");
    try {
      if (tab === "services") {
        if (!svcForm.clientId || !svcForm.title.trim()) {
          setError("العميل وعنوان الخدمة مطلوبان");
          setSaving(false);
          return;
        }
        const payload = {
          clientId: Number(svcForm.clientId),
          title: svcForm.title.trim(),
          amount: svcForm.amount ? Number(svcForm.amount) : null,
          deliveryDate: svcForm.deliveryDate || null,
          status: svcForm.status,
          notes: svcForm.notes || null,
        };
        if (editId) updateService(editId, payload);
        else createService(payload);
      } else {
        if (!ctForm.clientId || !ctForm.title.trim()) {
          setError("العميل وعنوان العقد مطلوبان");
          setSaving(false);
          return;
        }
        const payload = {
          clientId: Number(ctForm.clientId),
          title: ctForm.title.trim(),
          amount: ctForm.amount ? Number(ctForm.amount) : null,
          startDate: ctForm.startDate || null,
          endDate: ctForm.endDate || null,
          status: ctForm.status,
          notes: ctForm.notes || null,
        };
        if (editId) updateContract(editId, payload);
        else createContract(payload);
      }
      setModalOpen(false);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ");
    } finally {
      setSaving(false);
    }
  };

  const filteredServices = services.filter(
    (s) =>
      !search ||
      s.title.includes(search) ||
      s.clientName.includes(search) ||
      s.code.includes(search)
  );
  const filteredContracts = contracts.filter(
    (c) =>
      !search ||
      c.title.includes(search) ||
      c.clientName.includes(search) ||
      c.code.includes(search)
  );

  return (
    <>
      <PageHeader
        title="الخدمات والعقود"
        subtitle={`${services.length} خدمة · ${contracts.length} عقد`}
        action={<Button onClick={openCreate}>سجل جديد</Button>}
      />

      <div className="p-8">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="flex rounded-xl border border-[#dfe5dc] bg-[#fafbf7] p-1">
            <button
              type="button"
              onClick={() => setTab("services")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                tab === "services"
                  ? "bg-[#194c3c] text-[#fafbf7]"
                  : "text-[#667068]"
              }`}
            >
              الخدمات
            </button>
            <button
              type="button"
              onClick={() => setTab("contracts")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                tab === "contracts"
                  ? "bg-[#194c3c] text-[#fafbf7]"
                  : "text-[#667068]"
              }`}
            >
              العقود
            </button>
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث..."
            className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border border-[#dfe5dc] bg-[#fafbf7] text-sm"
          />
        </div>

        <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-[#667068]">جارٍ التحميل...</div>
          ) : tab === "services" ? (
            filteredServices.length === 0 ? (
              <div className="p-12 text-center text-[#667068]">لا توجد خدمات</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#eef2e9] text-[#667068] text-xs">
                      <th className="px-4 py-3 text-right">الرمز</th>
                      <th className="px-4 py-3 text-right">الخدمة</th>
                      <th className="px-4 py-3 text-right">العميل</th>
                      <th className="px-4 py-3 text-right">المبلغ</th>
                      <th className="px-4 py-3 text-right">تاريخ المخرج</th>
                      <th className="px-4 py-3 text-right">الحالة</th>
                      <th className="px-4 py-3 text-right">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#dfe5dc]">
                    {filteredServices.map((s) => (
                      <tr key={s.id} className="hover:bg-[#eef2e9]/40">
                        <td className="px-4 py-3 font-mono text-xs text-[#8a9688]">{s.code}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#202e28]">{s.title}</div>
                          {s.notes && (
                            <div className="text-xs text-[#8a9688] truncate max-w-[220px]">{s.notes}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#667068]">{s.clientName}</td>
                        <td className="px-4 py-3">{formatCurrency(s.amount)}</td>
                        <td className="px-4 py-3 text-[#667068]">{s.deliveryDate || "—"}</td>
                        <td className="px-4 py-3"><Badge status={s.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => openEditService(s)} className="w-8 h-8 rounded-lg text-[#667068] hover:bg-[#eef2e9]">✎</button>
                            <button
                              onClick={() => {
                                if (confirm("حذف الخدمة؟")) {
                                  deleteService(s.id);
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
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : filteredContracts.length === 0 ? (
            <div className="p-12 text-center text-[#667068]">لا توجد عقود بعد</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#eef2e9] text-[#667068] text-xs">
                    <th className="px-4 py-3 text-right">الرمز</th>
                    <th className="px-4 py-3 text-right">العقد</th>
                    <th className="px-4 py-3 text-right">العميل</th>
                    <th className="px-4 py-3 text-right">البداية</th>
                    <th className="px-4 py-3 text-right">النهاية</th>
                    <th className="px-4 py-3 text-right">القيمة</th>
                    <th className="px-4 py-3 text-right">الحالة</th>
                    <th className="px-4 py-3 text-right">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dfe5dc]">
                  {filteredContracts.map((c) => (
                    <tr key={c.id} className="hover:bg-[#eef2e9]/40">
                      <td className="px-4 py-3 font-mono text-xs text-[#8a9688]">{c.code}</td>
                      <td className="px-4 py-3 font-medium">{c.title}</td>
                      <td className="px-4 py-3 text-[#667068]">{c.clientName}</td>
                      <td className="px-4 py-3">{c.startDate || "—"}</td>
                      <td className="px-4 py-3">{c.endDate || "—"}</td>
                      <td className="px-4 py-3">{formatCurrency(c.amount)}</td>
                      <td className="px-4 py-3"><Badge status={c.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => openEditContract(c)} className="w-8 h-8 rounded-lg text-[#667068] hover:bg-[#eef2e9]">✎</button>
                          <button
                            onClick={() => {
                              if (confirm("حذف العقد؟")) {
                                deleteContract(c.id);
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
        title={
          tab === "services"
            ? editId
              ? "تعديل خدمة"
              : "خدمة جديدة"
            : editId
              ? "تعديل عقد"
              : "عقد جديد"
        }
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}

          {tab === "services" ? (
            <>
              <SelectFieldKV
                label="العميل"
                value={svcForm.clientId}
                onChange={(v) => setSvcForm((p) => ({ ...p, clientId: v }))}
                options={clients.map((c) => ({ value: String(c.id), label: c.name }))}
                required
                placeholder="اختر العميل..."
              />
              <TextField
                label="عنوان الخدمة"
                value={svcForm.title}
                onChange={(v) => setSvcForm((p) => ({ ...p, title: v }))}
                required
                placeholder="ملف تجاري على جوجل"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextField
                  label="المبلغ"
                  value={svcForm.amount}
                  onChange={(v) => setSvcForm((p) => ({ ...p, amount: v }))}
                  type="number"
                />
                <TextField
                  label="تاريخ المخرج"
                  value={svcForm.deliveryDate}
                  onChange={(v) => setSvcForm((p) => ({ ...p, deliveryDate: v }))}
                  type="date"
                />
                <SelectField
                  label="الحالة"
                  value={svcForm.status}
                  onChange={(v) => setSvcForm((p) => ({ ...p, status: v }))}
                  options={SERVICE_STATUS}
                />
              </div>
              <TextArea
                label="ملاحظات"
                value={svcForm.notes}
                onChange={(v) => setSvcForm((p) => ({ ...p, notes: v }))}
                placeholder="تغيّر الاتفاق، تفاصيل التسليم..."
              />
            </>
          ) : (
            <>
              <SelectFieldKV
                label="العميل"
                value={ctForm.clientId}
                onChange={(v) => setCtForm((p) => ({ ...p, clientId: v }))}
                options={clients.map((c) => ({ value: String(c.id), label: c.name }))}
                required
                placeholder="اختر العميل..."
              />
              <TextField
                label="عنوان العقد"
                value={ctForm.title}
                onChange={(v) => setCtForm((p) => ({ ...p, title: v }))}
                required
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="تاريخ البداية"
                  value={ctForm.startDate}
                  onChange={(v) => setCtForm((p) => ({ ...p, startDate: v }))}
                  type="date"
                />
                <TextField
                  label="تاريخ النهاية"
                  value={ctForm.endDate}
                  onChange={(v) => setCtForm((p) => ({ ...p, endDate: v }))}
                  type="date"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="القيمة"
                  value={ctForm.amount}
                  onChange={(v) => setCtForm((p) => ({ ...p, amount: v }))}
                  type="number"
                />
                <SelectField
                  label="الحالة"
                  value={ctForm.status}
                  onChange={(v) => setCtForm((p) => ({ ...p, status: v }))}
                  options={CONTRACT_STATUS}
                />
              </div>
              <TextArea
                label="ملاحظات"
                value={ctForm.notes}
                onChange={(v) => setCtForm((p) => ({ ...p, notes: v }))}
              />
            </>
          )}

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
