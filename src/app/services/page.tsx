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
  createContract,
  updateContract,
  deleteContract,
  type Client,
  type Service,
  type Contract,
} from "@/lib/store";
import {
  getCatalog,
  upsertCatalogItem,
  deleteCatalogItem,
  newCatalogId,
  ADDON_DISCOUNT_PERCENT,
  priceAfterAddonDiscount,
  getCatalogSections,
  findCatalogItem,
  type CatalogItem,
  type ServiceKind,
} from "@/lib/catalog";

const SERVICE_STATUS = ["جاري", "مكتمل", "متوقف", "ملغي"];
const CONTRACT_STATUS = ["جاري", "مكتمل", "منتهي", "متوقف", "ملغي"];
const CUSTOM_SERVICE_VALUE = "__custom__";
const SECTIONS = ["الموقع", "الملف التجاري", "الإعلان", "خدمات إضافية"];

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
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [catalogModal, setCatalogModal] = useState(false);
  const [editCatalogId, setEditCatalogId] = useState<string | null>(null);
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

  const [catForm, setCatForm] = useState({
    section: "الإعلان",
    name: "",
    price: "",
    kind: "رئيسية" as ServiceKind,
    unit: "",
  });

  const load = useCallback(() => {
    setLoading(true);
    setServices(getServices());
    setContracts(getContracts());
    setClients(getClients());
    setCatalog(getCatalog());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isCustomService = catalogId === CUSTOM_SERVICE_VALUE;

  const catalogOptions = useMemo(
    () => [
      ...catalog.map((i) => ({
        value: i.id,
        label: `${i.name} — ${i.price}${i.unit ? " / " + i.unit : ""}`,
      })),
      { value: CUSTOM_SERVICE_VALUE, label: "＋ غير موجودة في الدليل" },
    ],
    [catalog]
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
      }));
      return;
    }
    const item = findCatalogItem(id, catalog);
    if (!item) return;
    const useDiscount = item.kind === "إضافية" && applyAddonDiscount;
    const agreed = useDiscount ? priceAfterAddonDiscount(item.price) : item.price;
    setSvcForm((p) => ({
      ...p,
      title: item.name,
      listPrice: String(item.price),
      amount: String(agreed),
      dealNote: useDiscount ? `خصم ${ADDON_DISCOUNT_PERCENT}٪` : "",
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

  const openCatalogForm = (item?: CatalogItem) => {
    if (item) {
      setEditCatalogId(item.id);
      setCatForm({
        section: item.section,
        name: item.name,
        price: String(item.price),
        kind: item.kind,
        unit: item.unit || "",
      });
    } else {
      setEditCatalogId(null);
      setCatForm({
        section: "الإعلان",
        name: "",
        price: "",
        kind: "رئيسية",
        unit: "",
      });
    }
    setCatalogModal(true);
  };

  const saveCatalogItem = () => {
    if (!catForm.name.trim() || !catForm.price) return;
    const item: CatalogItem = {
      id: editCatalogId || newCatalogId(),
      section: catForm.section,
      name: catForm.name.trim(),
      price: Number(catForm.price),
      kind: catForm.kind,
      unit: catForm.unit.trim() || undefined,
    };
    setCatalog(upsertCatalogItem(item));
    setCatalogModal(false);
  };

  const save = () => {
    setSaving(true);
    setError("");
    try {
      if (tab === "contracts") {
        if (!ctForm.clientId || !ctForm.title.trim()) {
          setError("العميل والعنوان مطلوبان");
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
        if (!svcForm.clientId || !svcForm.title.trim()) {
          setError("العميل واسم الخدمة مطلوبان");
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
    return (
      !q ||
      s.title.includes(q) ||
      s.clientName.includes(q) ||
      s.code.includes(q)
    );
  });

  const filteredContracts = contracts.filter(
    (c) =>
      !search ||
      c.title.includes(search) ||
      c.clientName.includes(search)
  );

  const sections = getCatalogSections(catalog);

  return (
    <>
      <PageHeader
        title="الخدمات"
        subtitle={`${services.length} مسجّلة · ${contracts.length} عقد`}
        action={
          tab === "services" ? (
            <Button onClick={openCreateService}>+ خدمة</Button>
          ) : tab === "contracts" ? (
            <Button onClick={openCreateContract}>+ عقد</Button>
          ) : (
            <Button onClick={() => openCatalogForm()}>+ بند في الدليل</Button>
          )
        }
      />

      <div className="p-6 md:p-8 space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          {(
            [
              ["services", "المسجّلة"],
              ["contracts", "العقود"],
              ["catalog", "دليل الأسعار"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${
                tab === key
                  ? "bg-[#194c3c] text-white border-[#194c3c]"
                  : "bg-white text-[#667068] border-[#dfe5dc]"
              }`}
            >
              {label}
            </button>
          ))}
          {tab !== "catalog" && (
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث..."
              className="mr-auto min-w-[160px] flex-1 max-w-xs px-3 py-2 rounded-full border border-[#dfe5dc] text-sm bg-white"
            />
          )}
        </div>

        {/* قائمة خدمات بسيطة */}
        {tab === "services" && (
          <div className="bg-white rounded-2xl border border-[#dfe5dc] divide-y divide-[#dfe5dc]">
            {loading ? (
              <div className="p-8 text-center text-[#8a9688]">...</div>
            ) : filteredServices.length === 0 ? (
              <div className="p-10 text-center text-[#8a9688]">لا خدمات</div>
            ) : (
              filteredServices.map((s) => (
                <Link
                  key={s.id}
                  href={`/services/${s.id}`}
                  className="flex items-center gap-3 px-4 py-3.5 hover:bg-[#f5f7f2] transition"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[#202e28] truncate">
                        {s.title}
                      </span>
                      <Badge status={s.status} />
                    </div>
                    <div className="text-sm text-[#667068] truncate mt-0.5">
                      {s.clientName}
                      {s.deliveryDate ? ` · ${s.deliveryDate}` : ""}
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <div className="font-bold text-[#194c3c] tabular-nums">
                      {formatCurrency(s.amount)}
                    </div>
                    {s.listPrice != null && s.listPrice !== s.amount && (
                      <div className="text-[11px] text-[#8a9688] line-through tabular-nums">
                        {formatCurrency(s.listPrice)}
                      </div>
                    )}
                  </div>
                  <span className="text-[#8a9688]">‹</span>
                </Link>
              ))
            )}
          </div>
        )}

        {/* عقود */}
        {tab === "contracts" && (
          <div className="bg-white rounded-2xl border border-[#dfe5dc] divide-y divide-[#dfe5dc]">
            {filteredContracts.length === 0 ? (
              <div className="p-10 text-center text-[#8a9688]">لا عقود</div>
            ) : (
              filteredContracts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 px-4 py-3.5"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[#202e28]">{c.title}</div>
                    <div className="text-sm text-[#667068]">
                      {c.clientName}
                      {c.billingDay ? ` · يوم ${c.billingDay}` : ""}
                    </div>
                  </div>
                  <span className="font-bold tabular-nums text-[#194c3c]">
                    {formatCurrency(c.amount)}
                  </span>
                  <Badge status={c.status} />
                  <button
                    type="button"
                    className="text-sm text-[#194c3c]"
                    onClick={() => openEditContract(c)}
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    className="text-sm text-red-600"
                    onClick={() => {
                      if (confirm("حذف؟")) {
                        deleteContract(c.id);
                        load();
                      }
                    }}
                  >
                    حذف
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* دليل أسعار قابل للتحرير */}
        {tab === "catalog" && (
          <div className="space-y-4">
            <p className="text-sm text-[#667068]">
              عدّل السعر أو أضف خدمة جديدة للدليل. عند تسجيل خدمة لعميل يُنسخ السعر كـ «قائمة» ويمكن تغيير «المتفق».
            </p>
            {sections.map((section) => (
              <div
                key={section}
                className="bg-white rounded-2xl border border-[#dfe5dc] overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-[#f5f7f2] font-bold text-sm text-[#202e28]">
                  {section}
                </div>
                <div className="divide-y divide-[#dfe5dc]">
                  {catalog
                    .filter((i) => i.section === section)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-[#202e28]">{item.name}</div>
                          <div className="text-[11px] text-[#8a9688]">
                            {item.kind}
                            {item.unit ? ` · ${item.unit}` : ""}
                            {item.kind === "إضافية" &&
                              ` · بعد خصم: ${formatCurrency(priceAfterAddonDiscount(item.price))}`}
                          </div>
                        </div>
                        <span className="font-bold tabular-nums text-[#194c3c] text-lg">
                          {formatCurrency(item.price)}
                        </span>
                        <button
                          type="button"
                          className="text-sm text-[#194c3c] font-semibold"
                          onClick={() => openCatalogForm(item)}
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          className="text-sm text-red-600"
                          onClick={() => {
                            if (confirm(`حذف «${item.name}» من الدليل؟`)) {
                              setCatalog(deleteCatalogItem(item.id));
                            }
                          }}
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* مودال خدمة / عقد */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={tab === "contracts" ? (editContractId ? "تعديل عقد" : "عقد جديد") : "خدمة جديدة"}
        maxWidth="max-w-lg"
      >
        <div className="space-y-3">
          {error && <div className="p-2 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

          {tab === "contracts" ? (
            <>
              <SelectFieldKV
                label="العميل"
                value={ctForm.clientId}
                onChange={(v) => setCtForm((p) => ({ ...p, clientId: v }))}
                options={clients.map((c) => ({ value: String(c.id), label: c.name }))}
                required
                placeholder="اختر..."
              />
              <TextField label="العنوان" value={ctForm.title} onChange={(v) => setCtForm((p) => ({ ...p, title: v }))} required />
              <div className="grid grid-cols-2 gap-3">
                <TextField label="القيمة" value={ctForm.amount} onChange={(v) => setCtForm((p) => ({ ...p, amount: v }))} type="number" />
                <TextField label="يوم الاستحقاق" value={ctForm.billingDay} onChange={(v) => setCtForm((p) => ({ ...p, billingDay: v }))} type="number" placeholder="9" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <TextField label="بداية" value={ctForm.startDate} onChange={(v) => setCtForm((p) => ({ ...p, startDate: v }))} type="date" />
                <TextField label="نهاية" value={ctForm.endDate} onChange={(v) => setCtForm((p) => ({ ...p, endDate: v }))} type="date" />
              </div>
              <SelectField label="الحالة" value={ctForm.status} onChange={(v) => setCtForm((p) => ({ ...p, status: v }))} options={CONTRACT_STATUS} />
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
                placeholder="اختر..."
              />
              <SelectFieldKV
                label="من الدليل"
                value={catalogId}
                onChange={pickFromCatalog}
                options={catalogOptions}
                placeholder="اختر خدمة..."
              />
              {(isCustomService || catalogId) && (
                <>
                  {isCustomService && (
                    <TextField
                      label="اسم الخدمة"
                      value={svcForm.title}
                      onChange={(v) => setSvcForm((p) => ({ ...p, title: v }))}
                      required
                    />
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <TextField
                      label="سعر القائمة"
                      value={svcForm.listPrice}
                      onChange={(v) => setSvcForm((p) => ({ ...p, listPrice: v }))}
                      type="number"
                    />
                    <TextField
                      label="المتفق"
                      value={svcForm.amount}
                      onChange={(v) => setSvcForm((p) => ({ ...p, amount: v }))}
                      type="number"
                    />
                  </div>
                  <TextField
                    label="سبب الخصم"
                    value={svcForm.dealNote}
                    onChange={(v) => setSvcForm((p) => ({ ...p, dealNote: v }))}
                    placeholder="سوق لي..."
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <TextField
                      label="المخرج"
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
            </>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#dfe5dc]">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={save} disabled={saving}>
              حفظ
            </Button>
          </div>
        </div>
      </Modal>

      {/* مودال بند الدليل */}
      <Modal
        open={catalogModal}
        onClose={() => setCatalogModal(false)}
        title={editCatalogId ? "تعديل بند" : "بند جديد في الدليل"}
        maxWidth="max-w-md"
      >
        <div className="space-y-3">
          <SelectField
            label="القسم"
            value={catForm.section}
            onChange={(v) => setCatForm((p) => ({ ...p, section: v }))}
            options={SECTIONS}
          />
          <TextField
            label="الاسم"
            value={catForm.name}
            onChange={(v) => setCatForm((p) => ({ ...p, name: v }))}
            required
            placeholder="حساب إعلاني وإعلان"
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="السعر"
              value={catForm.price}
              onChange={(v) => setCatForm((p) => ({ ...p, price: v }))}
              type="number"
              required
            />
            <SelectField
              label="النوع"
              value={catForm.kind}
              onChange={(v) =>
                setCatForm((p) => ({ ...p, kind: v as ServiceKind }))
              }
              options={["رئيسية", "إضافية"]}
            />
          </div>
          <TextField
            label="الوحدة (اختياري)"
            value={catForm.unit}
            onChange={(v) => setCatForm((p) => ({ ...p, unit: v }))}
            placeholder="شهرياً / سنوياً"
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-[#dfe5dc]">
            <Button variant="secondary" onClick={() => setCatalogModal(false)}>
              إلغاء
            </Button>
            <Button onClick={saveCatalogItem}>حفظ في الدليل</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
