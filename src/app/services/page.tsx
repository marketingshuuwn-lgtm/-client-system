"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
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
import {
  SERVICE_CATALOG,
  ADDON_DISCOUNT_PERCENT,
  priceAfterAddonDiscount,
  getCatalogSections,
  findCatalogItem,
  type CatalogItem,
} from "@/lib/catalog";

const SERVICE_STATUS = ["جاري", "مكتمل", "متوقف", "ملغي"];
const CONTRACT_STATUS = ["جاري", "مكتمل", "منتهي", "متوقف", "ملغي"];
const CUSTOM_SERVICE_VALUE = "__custom__";

function formatCurrency(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("ar-EG", { maximumFractionDigits: 0 });
}

export default function ServicesPage() {
  const [tab, setTab] = useState<"services" | "contracts" | "catalog">("services");
  const [services, setServices] = useState<Service[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [catalogId, setCatalogId] = useState("");
  const [applyAddonDiscount, setApplyAddonDiscount] = useState(false);

  const [svcForm, setSvcForm] = useState({
    clientId: "",
    title: "",
    amount: "",
    approxDuration: "",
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

  const isCustomService = catalogId === CUSTOM_SERVICE_VALUE;

  const catalogOptions = useMemo(
    () => [
      ...SERVICE_CATALOG.map((i) => ({
        value: i.id,
        label: `${i.section} — ${i.name} (${i.price}${i.unit ? " " + i.unit : ""})`,
      })),
      { value: CUSTOM_SERVICE_VALUE, label: "＋ خدمة مخصصة (غير موجودة في الدليل)" },
    ],
    []
  );

  const pickFromCatalog = (id: string) => {
    setCatalogId(id);
    if (id === CUSTOM_SERVICE_VALUE) {
      setApplyAddonDiscount(false);
      setSvcForm((p) => ({
        ...p,
        title: "",
        amount: "",
        approxDuration: "",
        notes: "",
      }));
      return;
    }
    const item = findCatalogItem(id);
    if (!item) return;
    const useDiscount = item.kind === "إضافية" && applyAddonDiscount;
    const price = useDiscount ? priceAfterAddonDiscount(item.price) : item.price;
    setSvcForm((p) => ({
      ...p,
      title: item.name,
      amount: String(price),
      notes:
        item.kind === "إضافية"
          ? useDiscount
            ? `خدمة إضافية — خصم ${ADDON_DISCOUNT_PERCENT}٪ مع خدمة رئيسية (الأصل ${item.price}${item.unit ? " " + item.unit : ""})`
            : `خدمة إضافية — السعر الكامل${item.unit ? " · " + item.unit : ""}`
          : "",
    }));
  };

  const openCreate = () => {
    if (tab === "catalog") setTab("services");
    setEditId(null);
    setError("");
    setCatalogId("");
    setApplyAddonDiscount(false);
    if (tab === "contracts") {
      setCtForm({
        clientId: "",
        title: "",
        amount: "",
        startDate: "",
        endDate: "",
        status: "جاري",
        notes: "",
      });
    } else {
      setSvcForm({
        clientId: "",
        title: "",
        amount: "",
        approxDuration: "",
        deliveryDate: "",
        status: "جاري",
        notes: "",
      });
    }
    setModalOpen(true);
  };

  const openCreateFromCatalog = (item: CatalogItem) => {
    setTab("services");
    setEditId(null);
    setError("");
    setCatalogId(item.id);
    setApplyAddonDiscount(item.kind === "إضافية");
    const price =
      item.kind === "إضافية"
        ? priceAfterAddonDiscount(item.price)
        : item.price;
    setSvcForm({
      clientId: "",
      title: item.name,
      amount: String(price),
      approxDuration: "",
      deliveryDate: "",
      status: "جاري",
      notes:
        item.kind === "إضافية"
          ? `خدمة إضافية — خصم ${ADDON_DISCOUNT_PERCENT}٪ مع خدمة رئيسية (الأصل ${item.price}${item.unit ? " " + item.unit : ""})`
          : "",
    });
    setModalOpen(true);
  };

  const openEditService = (s: Service) => {
    setTab("services");
    setEditId(s.id);
    const match = SERVICE_CATALOG.find((i) => i.name === s.title);
    setCatalogId(match ? match.id : CUSTOM_SERVICE_VALUE);
    setApplyAddonDiscount(false);
    setSvcForm({
      clientId: String(s.clientId),
      title: s.title,
      amount: s.amount != null ? String(s.amount) : "",
      approxDuration: s.approxDuration || "",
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
      if (tab === "contracts") {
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
      } else {
        if (!svcForm.clientId) {
          setError("اختر العميل");
          setSaving(false);
          return;
        }
        if (!catalogId) {
          setError("اختر الخدمة من الدليل أو خدمة مخصصة");
          setSaving(false);
          return;
        }
        if (isCustomService) {
          if (!svcForm.title.trim()) {
            setError("اسم الخدمة مطلوب");
            setSaving(false);
            return;
          }
          if (!svcForm.amount.trim()) {
            setError("سعر الخدمة مطلوب");
            setSaving(false);
            return;
          }
          if (!svcForm.approxDuration.trim()) {
            setError("المدة التقريبية مطلوبة");
            setSaving(false);
            return;
          }
        } else if (!svcForm.title.trim()) {
          setError("اختر خدمة من الدليل");
          setSaving(false);
          return;
        }

        const payload = {
          clientId: Number(svcForm.clientId),
          title: svcForm.title.trim(),
          amount: svcForm.amount ? Number(svcForm.amount) : null,
          approxDuration: svcForm.approxDuration.trim() || null,
          deliveryDate: svcForm.deliveryDate || null,
          status: svcForm.status,
          notes: svcForm.notes.trim() || null,
        };
        if (editId) updateService(editId, payload);
        else createService(payload);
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

  const sections = getCatalogSections();

  return (
    <>
      <PageHeader
        title="الخدمات والعقود"
        subtitle={`${services.length} خدمة · ${contracts.length} عقد · دليل تسعير`}
        action={
          tab !== "catalog" ? (
            <Button onClick={openCreate}>سجل جديد</Button>
          ) : undefined
        }
      />

      <div className="p-8">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="flex rounded-xl border border-[#dfe5dc] bg-[#fafbf7] p-1">
            {(
              [
                ["services", "الخدمات"],
                ["contracts", "العقود"],
                ["catalog", "دليل الأسعار"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                  tab === key
                    ? "bg-[#194c3c] text-[#fafbf7]"
                    : "text-[#667068]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {tab !== "catalog" && (
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث..."
              className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border border-[#dfe5dc] bg-[#fafbf7] text-sm"
            />
          )}
        </div>

        {tab === "catalog" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#dfe5dc] bg-[#eef2e9]/80 p-4 text-sm text-[#35403a]">
              <p className="font-semibold text-[#194c3c] mb-1">قاعدة الخصم</p>
              <p>
                عند حصول العميل على <strong>خدمة رئيسية</strong> يتاح خصم{" "}
                <strong>{ADDON_DISCOUNT_PERCENT}٪</strong> على{" "}
                <strong>الخدمة الإضافية</strong>.
              </p>
            </div>

            {sections.map((section) => {
              const items = SERVICE_CATALOG.filter((i) => i.section === section);
              return (
                <div
                  key={section}
                  className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] overflow-hidden"
                >
                  <div className="px-5 py-3 border-b border-[#dfe5dc] bg-[#eef2e9]">
                    <h3 className="font-bold text-[#202e28]">{section}</h3>
                  </div>
                  <div className="divide-y divide-[#dfe5dc]">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                      >
                        <div>
                          <div className="font-medium text-[#202e28]">{item.name}</div>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full border ${
                                item.kind === "رئيسية"
                                  ? "bg-[#eef2e9] text-[#194c3c] border-[#194c3c]/20"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}
                            >
                              {item.kind}
                            </span>
                            {item.unit && (
                              <span className="text-xs text-[#8a9688]">{item.unit}</span>
                            )}
                            {item.kind === "إضافية" && (
                              <span className="text-xs text-[#667068]">
                                بعد الخصم:{" "}
                                {formatCurrency(priceAfterAddonDiscount(item.price))} ر.س
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-left">
                            <div className="text-lg font-bold text-[#194c3c] tabular-nums">
                              {formatCurrency(item.price)}
                            </div>
                            <div className="text-[11px] text-[#8a9688]">ريال</div>
                          </div>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openCreateFromCatalog(item)}
                          >
                            تسجيل لعميل
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab !== "catalog" && (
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
                        <th className="px-4 py-3 text-right">المدة</th>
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
                          <td className="px-4 py-3 text-[#667068]">{s.approxDuration || "—"}</td>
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
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          tab === "contracts"
            ? editId
              ? "تعديل عقد"
              : "عقد جديد"
            : editId
              ? "تعديل خدمة"
              : "خدمة جديدة"
        }
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}

          {tab === "contracts" ? (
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
                <TextField label="تاريخ البداية" value={ctForm.startDate} onChange={(v) => setCtForm((p) => ({ ...p, startDate: v }))} type="date" />
                <TextField label="تاريخ النهاية" value={ctForm.endDate} onChange={(v) => setCtForm((p) => ({ ...p, endDate: v }))} type="date" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField label="القيمة" value={ctForm.amount} onChange={(v) => setCtForm((p) => ({ ...p, amount: v }))} type="number" />
                <SelectField label="الحالة" value={ctForm.status} onChange={(v) => setCtForm((p) => ({ ...p, status: v }))} options={CONTRACT_STATUS} />
              </div>
              <TextArea label="ملاحظات" value={ctForm.notes} onChange={(v) => setCtForm((p) => ({ ...p, notes: v }))} />
            </>
          ) : (
            <>
              <SelectFieldKV
                label="العميل"
                value={svcForm.clientId}
                onChange={(v) => setSvcForm((p) => ({ ...p, clientId: v }))}
                options={clients.map((c) => ({ value: String(c.id), label: c.name }))}
                required
                placeholder="اختر العميل..."
              />

              <SelectFieldKV
                label="الخدمة"
                value={catalogId}
                onChange={pickFromCatalog}
                options={catalogOptions}
                required
                placeholder="اختر من الدليل..."
              />

              {!isCustomService && catalogId && findCatalogItem(catalogId)?.kind === "إضافية" && (
                <label className="flex items-center gap-2 text-sm text-[#35403a]">
                  <input
                    type="checkbox"
                    checked={applyAddonDiscount}
                    onChange={(e) => {
                      const on = e.target.checked;
                      setApplyAddonDiscount(on);
                      const item = findCatalogItem(catalogId);
                      if (!item) return;
                      const price = on
                        ? priceAfterAddonDiscount(item.price)
                        : item.price;
                      setSvcForm((p) => ({
                        ...p,
                        amount: String(price),
                        notes: on
                          ? `خدمة إضافية — خصم ${ADDON_DISCOUNT_PERCENT}٪ مع خدمة رئيسية (الأصل ${item.price}${item.unit ? " " + item.unit : ""})`
                          : `خدمة إضافية — السعر الكامل${item.unit ? " · " + item.unit : ""}`,
                      }));
                    }}
                  />
                  تطبيق خصم {ADDON_DISCOUNT_PERCENT}٪ (مع خدمة رئيسية)
                </label>
              )}

              {isCustomService ? (
                <>
                  <TextField
                    label="اسم الخدمة"
                    value={svcForm.title}
                    onChange={(v) => setSvcForm((p) => ({ ...p, title: v }))}
                    required
                    placeholder="مثال: تصميم هوية مصغّرة"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextField
                      label="السعر"
                      value={svcForm.amount}
                      onChange={(v) => setSvcForm((p) => ({ ...p, amount: v }))}
                      type="number"
                      required
                      placeholder="0"
                    />
                    <TextField
                      label="المدة التقريبية"
                      value={svcForm.approxDuration}
                      onChange={(v) => setSvcForm((p) => ({ ...p, approxDuration: v }))}
                      required
                      placeholder="مثال: 3–5 أيام"
                    />
                  </div>
                  <TextArea
                    label="وصف (اختياري)"
                    value={svcForm.notes}
                    onChange={(v) => setSvcForm((p) => ({ ...p, notes: v }))}
                    placeholder="نطاق العمل، ما يشمله وما لا يشمله..."
                  />
                </>
              ) : (
                <>
                  {catalogId && (
                    <div className="rounded-xl border border-[#dfe5dc] bg-[#eef2e9]/50 px-4 py-3 text-sm">
                      <span className="text-[#667068]">الخدمة المختارة: </span>
                      <span className="font-semibold text-[#202e28]">{svcForm.title || "—"}</span>
                      {svcForm.amount && (
                        <span className="text-[#194c3c] font-bold mr-2">
                          {" "}
                          · {formatCurrency(Number(svcForm.amount))} ر.س
                        </span>
                      )}
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextField
                      label="السعر (قابل للتعديل)"
                      value={svcForm.amount}
                      onChange={(v) => setSvcForm((p) => ({ ...p, amount: v }))}
                      type="number"
                    />
                    <TextField
                      label="المدة التقريبية"
                      value={svcForm.approxDuration}
                      onChange={(v) => setSvcForm((p) => ({ ...p, approxDuration: v }))}
                      placeholder="مثال: أسبوع"
                    />
                  </div>
                  <TextArea
                    label="ملاحظات / وصف"
                    value={svcForm.notes}
                    onChange={(v) => setSvcForm((p) => ({ ...p, notes: v }))}
                    placeholder="تغيّر الاتفاق، خصم، نطاق التسليم..."
                  />
                </>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
