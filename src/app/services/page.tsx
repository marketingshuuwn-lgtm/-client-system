"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [tab, setTab] = useState<"services" | "contracts" | "catalog">("services");
  const [services, setServices] = useState<Service[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [editContractId, setEditContractId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [catalogId, setCatalogId] = useState("");
  const [applyAddonDiscount, setApplyAddonDiscount] = useState(false);

  const [svcForm, setSvcForm] = useState({
    clientId: "",
    title: "",
    listPrice: "",
    amount: "",
    approxDuration: "",
    deliveryDate: "",
    status: "جاري",
    dealNote: "",
    notes: "",
  });

  const [ctForm, setCtForm] = useState({
    clientId: "",
    title: "",
    amount: "",
    startDate: "",
    endDate: "",
    billingDay: "",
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
      { value: CUSTOM_SERVICE_VALUE, label: "＋ خدمة مخصصة" },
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
        listPrice: "",
        amount: "",
        dealNote: "",
        notes: "",
      }));
      return;
    }
    const item = findCatalogItem(id);
    if (!item) return;
    const useDiscount = item.kind === "إضافية" && applyAddonDiscount;
    const agreed = useDiscount ? priceAfterAddonDiscount(item.price) : item.price;
    setSvcForm((p) => ({
      ...p,
      title: item.name,
      listPrice: String(item.price),
      amount: String(agreed),
      dealNote: useDiscount
        ? `خصم ${ADDON_DISCOUNT_PERCENT}٪ على خدمة إضافية`
        : "",
    }));
  };

  const openCreateService = () => {
    setTab("services");
    setError("");
    setCatalogId("");
    setApplyAddonDiscount(false);
    setSvcForm({
      clientId: "",
      title: "",
      listPrice: "",
      amount: "",
      approxDuration: "",
      deliveryDate: "",
      status: "جاري",
      dealNote: "",
      notes: "",
    });
    setModalOpen(true);
  };

  const openCreateFromCatalog = (item: CatalogItem) => {
    setTab("services");
    setError("");
    setCatalogId(item.id);
    setApplyAddonDiscount(item.kind === "إضافية");
    const agreed =
      item.kind === "إضافية"
        ? priceAfterAddonDiscount(item.price)
        : item.price;
    setSvcForm({
      clientId: "",
      title: item.name,
      listPrice: String(item.price),
      amount: String(agreed),
      approxDuration: "",
      deliveryDate: "",
      status: "جاري",
      dealNote:
        item.kind === "إضافية"
          ? `خصم ${ADDON_DISCOUNT_PERCENT}٪ على خدمة إضافية`
          : "",
      notes: "",
    });
    setModalOpen(true);
  };

  const openCreateContract = () => {
    setTab("contracts");
    setEditContractId(null);
    setError("");
    setCtForm({
      clientId: "",
      title: "",
      amount: "",
      startDate: "",
      endDate: "",
      billingDay: "",
      status: "جاري",
      notes: "",
    });
    setModalOpen(true);
  };

  const openEditContract = (c: Contract) => {
    setTab("contracts");
    setEditContractId(c.id);
    setCtForm({
      clientId: String(c.clientId),
      title: c.title,
      amount: c.amount != null ? String(c.amount) : "",
      startDate: c.startDate || "",
      endDate: c.endDate || "",
      billingDay: c.billingDay != null ? String(c.billingDay) : "",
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
          billingDay: ctForm.billingDay ? Number(ctForm.billingDay) : null,
          status: ctForm.status,
          notes: ctForm.notes || null,
        };
        if (editContractId) updateContract(editContractId, payload);
        else createContract(payload);
        setModalOpen(false);
        load();
      } else {
        if (!svcForm.clientId) {
          setError("اختر العميل");
          setSaving(false);
          return;
        }
        if (!catalogId) {
          setError("اختر الخدمة من الدليل أو مخصصة");
          setSaving(false);
          return;
        }
        if (!svcForm.title.trim()) {
          setError("اسم الخدمة مطلوب");
          setSaving(false);
          return;
        }
        if (isCustomService && !svcForm.amount.trim()) {
          setError("السعر المتفق مطلوب");
          setSaving(false);
          return;
        }
        const created = createService({
          clientId: Number(svcForm.clientId),
          title: svcForm.title.trim(),
          listPrice: svcForm.listPrice ? Number(svcForm.listPrice) : null,
          amount: svcForm.amount ? Number(svcForm.amount) : null,
          approxDuration: svcForm.approxDuration.trim() || null,
          deliveryDate: svcForm.deliveryDate || null,
          status: svcForm.status,
          dealNote: svcForm.dealNote.trim() || null,
          notes: svcForm.notes.trim() || null,
        });
        setModalOpen(false);
        load();
        if (created) router.push(`/services/${created.id}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ");
    } finally {
      setSaving(false);
    }
  };

  const filteredServices = services.filter((s) => {
    const q = search.trim();
    const matchQ =
      !q ||
      s.title.includes(q) ||
      s.clientName.includes(q) ||
      s.code.includes(q);
    const matchS = statusFilter === "الكل" || s.status === statusFilter;
    return matchQ && matchS;
  });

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
        subtitle={`${services.length} خدمة · ${contracts.length} عقد`}
        action={
          tab === "services" ? (
            <Button onClick={openCreateService}>خدمة جديدة</Button>
          ) : tab === "contracts" ? (
            <Button onClick={openCreateContract}>عقد جديد</Button>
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
            <>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث..."
                className="flex-1 min-w-[180px] px-4 py-2.5 rounded-xl border border-[#dfe5dc] bg-[#fafbf7] text-sm"
              />
              {tab === "services" && (
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#dfe5dc] bg-[#fafbf7] text-sm"
                >
                  <option>الكل</option>
                  {SERVICE_STATUS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              )}
            </>
          )}
        </div>

        {tab === "catalog" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#dfe5dc] bg-[#eef2e9]/80 p-4 text-sm text-[#35403a]">
              <p className="font-semibold text-[#194c3c] mb-1">قاعدة الخصم</p>
              <p>
                خدمة رئيسية + إضافية ← خصم {ADDON_DISCOUNT_PERCENT}٪ على
                الإضافية. السعر في الدليل = سعر قائمة؛ عند التسجيل سجّل المتفق
                بعد الخصم منفصلاً.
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
                          <span className="text-[11px] text-[#667068]">{item.kind}</span>
                          {item.kind === "إضافية" && (
                            <span className="text-xs text-[#667068] mr-2">
                              بعد الخصم:{" "}
                              {formatCurrency(priceAfterAddonDiscount(item.price))}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-[#194c3c] tabular-nums">
                            {formatCurrency(item.price)}
                          </span>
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

        {tab === "services" && (
          <div className="space-y-2">
            {loading ? (
              <div className="p-8 text-center text-[#667068]">جارٍ التحميل...</div>
            ) : filteredServices.length === 0 ? (
              <div className="p-12 text-center bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] text-[#667068]">
                لا توجد خدمات
              </div>
            ) : (
              filteredServices.map((s) => {
                const discount =
                  s.listPrice != null &&
                  s.amount != null &&
                  s.listPrice > s.amount
                    ? s.listPrice - s.amount
                    : 0;
                return (
                  <Link
                    key={s.id}
                    href={`/services/${s.id}`}
                    className="block bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-4 hover:border-[#194c3c]/35 transition"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-[#8a9688]">{s.code}</span>
                          <h3 className="font-bold text-[#202e28]">{s.title}</h3>
                          <Badge status={s.status} />
                        </div>
                        <p className="text-sm text-[#667068]">
                          <span className="font-medium text-[#35403a]">{s.clientName}</span>
                          {s.deliveryDate && <> · مخرج {s.deliveryDate}</>}
                          {s.approxDuration && <> · {s.approxDuration}</>}
                        </p>
                        {s.dealNote && (
                          <p className="text-xs text-amber-800 mt-1">{s.dealNote}</p>
                        )}
                      </div>
                      <div className="text-left shrink-0">
                        <div className="text-lg font-bold text-[#194c3c] tabular-nums">
                          {formatCurrency(s.amount)}{" "}
                          <span className="text-xs font-normal text-[#8a9688]">متفق</span>
                        </div>
                        {s.listPrice != null && (
                          <div className="text-xs text-[#8a9688] tabular-nums">
                            قائمة {formatCurrency(s.listPrice)}
                            {discount > 0 && (
                              <span className="text-amber-700"> · خصم {formatCurrency(discount)}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        )}

        {tab === "contracts" && (
          <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-[#667068]">جارٍ التحميل...</div>
            ) : filteredContracts.length === 0 ? (
              <div className="p-12 text-center text-[#667068]">لا توجد عقود</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#eef2e9] text-[#667068] text-xs">
                      <th className="px-4 py-3 text-right">العقد</th>
                      <th className="px-4 py-3 text-right">العميل</th>
                      <th className="px-4 py-3 text-right">الاستحقاق</th>
                      <th className="px-4 py-3 text-right">القيمة</th>
                      <th className="px-4 py-3 text-right">الحالة</th>
                      <th className="px-4 py-3 text-right">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#dfe5dc]">
                    {filteredContracts.map((c) => (
                      <tr key={c.id} className="hover:bg-[#eef2e9]/40">
                        <td className="px-4 py-3">
                          <div className="font-medium">{c.title}</div>
                          <div className="text-xs text-[#8a9688]">{c.code}</div>
                        </td>
                        <td className="px-4 py-3">{c.clientName}</td>
                        <td className="px-4 py-3">
                          {c.billingDay ? `يوم ${c.billingDay}` : "—"}
                        </td>
                        <td className="px-4 py-3">{formatCurrency(c.amount)}</td>
                        <td className="px-4 py-3"><Badge status={c.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => openEditContract(c)}
                              className="w-8 h-8 rounded-lg text-[#667068] hover:bg-[#eef2e9]"
                            >
                              ✎
                            </button>
                            <button
                              type="button"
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
        title={tab === "contracts" ? (editContractId ? "تعديل عقد" : "عقد جديد") : "خدمة جديدة"}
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
                placeholder="متابعة شهرية للإعلان"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextField label="البداية" value={ctForm.startDate} onChange={(v) => setCtForm((p) => ({ ...p, startDate: v }))} type="date" />
                <TextField label="النهاية" value={ctForm.endDate} onChange={(v) => setCtForm((p) => ({ ...p, endDate: v }))} type="date" />
                <TextField label="يوم الاستحقاق الشهري" value={ctForm.billingDay} onChange={(v) => setCtForm((p) => ({ ...p, billingDay: v }))} type="number" placeholder="9" />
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
                placeholder="من الدليل..."
              />
              {!isCustomService && catalogId && findCatalogItem(catalogId)?.kind === "إضافية" && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={applyAddonDiscount}
                    onChange={(e) => {
                      const on = e.target.checked;
                      setApplyAddonDiscount(on);
                      const item = findCatalogItem(catalogId);
                      if (!item) return;
                      setSvcForm((p) => ({
                        ...p,
                        amount: String(on ? priceAfterAddonDiscount(item.price) : item.price),
                        dealNote: on ? `خصم ${ADDON_DISCOUNT_PERCENT}٪ على خدمة إضافية` : "",
                      }));
                    }}
                  />
                  تطبيق خصم {ADDON_DISCOUNT_PERCENT}٪
                </label>
              )}
              {isCustomService && (
                <TextField
                  label="اسم الخدمة"
                  value={svcForm.title}
                  onChange={(v) => setSvcForm((p) => ({ ...p, title: v }))}
                  required
                />
              )}
              {!isCustomService && catalogId && (
                <div className="rounded-xl bg-[#eef2e9]/60 border border-[#dfe5dc] px-4 py-2 text-sm">
                  <span className="text-[#667068]">المختارة: </span>
                  <strong>{svcForm.title}</strong>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="سعر القائمة"
                  value={svcForm.listPrice}
                  onChange={(v) => setSvcForm((p) => ({ ...p, listPrice: v }))}
                  type="number"
                  placeholder="قبل الخصم"
                />
                <TextField
                  label="المتفق (ما يُحصَّل)"
                  value={svcForm.amount}
                  onChange={(v) => setSvcForm((p) => ({ ...p, amount: v }))}
                  type="number"
                  required={isCustomService}
                />
              </div>
              <TextField
                label="سبب الخصم / الاتفاق"
                value={svcForm.dealNote}
                onChange={(v) => setSvcForm((p) => ({ ...p, dealNote: v }))}
                placeholder="خصم سوق لي، باقة، عرض..."
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextField
                  label="المدة التقريبية"
                  value={svcForm.approxDuration}
                  onChange={(v) => setSvcForm((p) => ({ ...p, approxDuration: v }))}
                  placeholder="3–5 أيام"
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
                label="ملاحظات تشغيلية"
                value={svcForm.notes}
                onChange={(v) => setSvcForm((p) => ({ ...p, notes: v }))}
                placeholder="تفاصيل تقنية قصيرة — الزيارات والاجتماعات من صفحة الخدمة"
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
