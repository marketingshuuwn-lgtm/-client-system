"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import {
  TextField,
  SelectField,
  SelectFieldKV,
  TextArea,
  Button,
  Badge,
} from "@/components/ui";
import {
  getService,
  updateService,
  deleteService,
  getClients,
  getPaymentsByService,
  getActivitiesByService,
  createActivity,
  deleteActivity,
  type Service,
  type Client,
  type Payment,
  type Activity,
} from "@/lib/store";

const SERVICE_STATUS = ["جاري", "مكتمل", "متوقف", "ملغي"];
const ACTIVITY_TYPES = ["زيارة", "اجتماع", "مكالمة", "طلب", "ملاحظة"] as const;

function formatCurrency(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("ar-EG", { maximumFractionDigits: 0 });
}

export default function ServiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [service, setService] = useState<Service | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const [form, setForm] = useState({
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

  const [actForm, setActForm] = useState({
    type: "زيارة" as Activity["type"],
    date: "",
    title: "",
    details: "",
  });

  const load = useCallback(() => {
    const s = getService(id);
    if (!s) {
      setService(null);
      return;
    }
    setService(s);
    setClients(getClients());
    setPayments(getPaymentsByService(id));
    setActivities(getActivitiesByService(id));
    setForm({
      clientId: String(s.clientId),
      title: s.title,
      listPrice: s.listPrice != null ? String(s.listPrice) : "",
      amount: s.amount != null ? String(s.amount) : "",
      approxDuration: s.approxDuration || "",
      deliveryDate: s.deliveryDate || "",
      status: s.status,
      dealNote: s.dealNote || "",
      notes: s.notes || "",
    });
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const save = () => {
    if (!form.title.trim()) {
      setError("اسم الخدمة مطلوب");
      return;
    }
    setSaving(true);
    setError("");
    setOk("");
    try {
      updateService(id, {
        clientId: Number(form.clientId),
        title: form.title.trim(),
        listPrice: form.listPrice ? Number(form.listPrice) : null,
        amount: form.amount ? Number(form.amount) : null,
        approxDuration: form.approxDuration.trim() || null,
        deliveryDate: form.deliveryDate || null,
        status: form.status,
        dealNote: form.dealNote.trim() || null,
        notes: form.notes.trim() || null,
      });
      setOk("تم الحفظ");
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ");
    } finally {
      setSaving(false);
    }
  };

  const addActivity = () => {
    if (!actForm.title.trim() || !service) return;
    createActivity({
      clientId: service.clientId,
      serviceId: id,
      type: actForm.type,
      date: actForm.date || null,
      title: actForm.title.trim(),
      details: actForm.details.trim() || null,
    });
    setActForm({ type: "زيارة", date: "", title: "", details: "" });
    load();
  };

  if (!service) {
    return (
      <div className="p-8">
        <p className="text-[#667068]">الخدمة غير موجودة.</p>
        <Link href="/services" className="text-[#194c3c] font-semibold text-sm mt-2 inline-block">
          ← العودة للخدمات
        </Link>
      </div>
    );
  }

  const discount =
    service.listPrice != null &&
    service.amount != null &&
    service.listPrice > service.amount
      ? service.listPrice - service.amount
      : 0;

  const paid = payments
    .filter((p) => p.status === "مسددة" || p.status === "بدون إيصال")
    .reduce((s, p) => s + p.amount, 0);
  const due = payments
    .filter((p) => p.status === "مطلوبة" || p.status === "منتظرة")
    .reduce((s, p) => s + p.amount, 0);

  return (
    <>
      <PageHeader
        title={service.title}
        subtitle={`${service.code} · ${service.clientName}`}
        action={
          <div className="flex gap-2">
            <Link href={`/clients`}>
              <Button variant="secondary" size="sm">
                العملاء
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                if (confirm("حذف هذه الخدمة؟")) {
                  deleteService(id);
                  router.push("/services");
                }
              }}
            >
              حذف
            </Button>
          </div>
        }
      />

      <div className="p-8 space-y-6 max-w-4xl">
        <Link href="/services" className="text-sm text-[#194c3c] font-semibold">
          ← كل الخدمات
        </Link>

        {/* ملخص مالي */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-[#dfe5dc] bg-[#fafbf7] p-4">
            <div className="text-xs text-[#8a9688] mb-1">سعر القائمة</div>
            <div className="text-xl font-bold text-[#202e28] tabular-nums">
              {formatCurrency(service.listPrice)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dfe5dc] bg-[#fafbf7] p-4">
            <div className="text-xs text-[#8a9688] mb-1">المتفق</div>
            <div className="text-xl font-bold text-[#194c3c] tabular-nums">
              {formatCurrency(service.amount)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dfe5dc] bg-[#fafbf7] p-4">
            <div className="text-xs text-[#8a9688] mb-1">محصّل</div>
            <div className="text-xl font-bold text-emerald-700 tabular-nums">
              {formatCurrency(paid)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dfe5dc] bg-[#fafbf7] p-4">
            <div className="text-xs text-[#8a9688] mb-1">متبقي / مطلوب</div>
            <div className="text-xl font-bold text-red-700 tabular-nums">
              {formatCurrency(due)}
            </div>
          </div>
        </div>

        {discount > 0 && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-sm text-amber-900">
            خصم {formatCurrency(discount)} ر.س
            {service.dealNote ? ` — ${service.dealNote}` : ""}
          </div>
        )}

        {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
        {ok && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-sm">{ok}</div>}

        {/* تعديل */}
        <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 space-y-4">
          <h2 className="font-bold text-[#202e28]">تخصيص الخدمة</h2>
          <SelectFieldKV
            label="العميل"
            value={form.clientId}
            onChange={(v) => setForm((p) => ({ ...p, clientId: v }))}
            options={clients.map((c) => ({ value: String(c.id), label: c.name }))}
            required
          />
          <TextField
            label="اسم الخدمة"
            value={form.title}
            onChange={(v) => setForm((p) => ({ ...p, title: v }))}
            required
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              label="سعر القائمة"
              value={form.listPrice}
              onChange={(v) => setForm((p) => ({ ...p, listPrice: v }))}
              type="number"
            />
            <TextField
              label="المتفق (ما يُحصَّل)"
              value={form.amount}
              onChange={(v) => setForm((p) => ({ ...p, amount: v }))}
              type="number"
            />
          </div>
          <TextField
            label="سبب الخصم / الاتفاق"
            value={form.dealNote}
            onChange={(v) => setForm((p) => ({ ...p, dealNote: v }))}
            placeholder="سوق لي، باقة، عرض جذب..."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextField
              label="المدة التقريبية"
              value={form.approxDuration}
              onChange={(v) => setForm((p) => ({ ...p, approxDuration: v }))}
            />
            <TextField
              label="تاريخ المخرج"
              value={form.deliveryDate}
              onChange={(v) => setForm((p) => ({ ...p, deliveryDate: v }))}
              type="date"
            />
            <SelectField
              label="الحالة"
              value={form.status}
              onChange={(v) => setForm((p) => ({ ...p, status: v }))}
              options={SERVICE_STATUS}
            />
          </div>
          <TextArea
            label="ملاحظات تشغيلية"
            value={form.notes}
            onChange={(v) => setForm((p) => ({ ...p, notes: v }))}
            placeholder="تفاصيل تقنية قصيرة فقط"
          />
          <div className="flex justify-end">
            <Button onClick={save} disabled={saving}>
              {saving ? "جارٍ الحفظ..." : "حفظ التعديلات"}
            </Button>
          </div>
        </div>

        {/* سجل الأحداث */}
        <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5 space-y-4">
          <h2 className="font-bold text-[#202e28]">سجل الأحداث</h2>
          <p className="text-xs text-[#667068]">
            زيارة · اجتماع · مكالمة · طلب — ليست ملاحظات عابرة
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <SelectField
              label="النوع"
              value={actForm.type}
              onChange={(v) =>
                setActForm((p) => ({ ...p, type: v as Activity["type"] }))
              }
              options={[...ACTIVITY_TYPES]}
            />
            <TextField
              label="التاريخ"
              value={actForm.date}
              onChange={(v) => setActForm((p) => ({ ...p, date: v }))}
              type="date"
            />
            <TextField
              label="العنوان"
              value={actForm.title}
              onChange={(v) => setActForm((p) => ({ ...p, title: v }))}
              placeholder="زيارة موقع، اجتماع ساعتين..."
            />
            <div className="flex items-end">
              <Button onClick={addActivity} size="sm">
                إضافة حدث
              </Button>
            </div>
          </div>
          <TextArea
            label="تفاصيل (اختياري)"
            value={actForm.details}
            onChange={(v) => setActForm((p) => ({ ...p, details: v }))}
          />
          <div className="space-y-2">
            {activities.length === 0 ? (
              <p className="text-sm text-[#8a9688]">لا أحداث بعد</p>
            ) : (
              activities.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#dfe5dc] px-3 py-2"
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-[#194c3c]">{a.type}</span>
                      <span className="text-[#202e28]">{a.title}</span>
                      {a.date && (
                        <span className="text-xs text-[#8a9688]">{a.date}</span>
                      )}
                    </div>
                    {a.details && (
                      <p className="text-xs text-[#667068] mt-0.5">{a.details}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="text-[#8a9688] hover:text-red-600"
                    onClick={() => {
                      deleteActivity(a.id);
                      load();
                    }}
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* تحصيل مرتبط */}
        <div className="bg-[#fafbf7] rounded-2xl border border-[#dfe5dc] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[#202e28]">التحصيل المرتبط</h2>
            <Link href="/payments" className="text-sm text-[#194c3c] font-semibold">
              صفحة التحصيل
            </Link>
          </div>
          {payments.length === 0 ? (
            <p className="text-sm text-[#8a9688]">لا دفعات مربوطة بهذه الخدمة</p>
          ) : (
            <ul className="space-y-2">
              {payments.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-sm border-b border-[#dfe5dc] pb-2"
                >
                  <span className="font-mono text-xs text-[#8a9688]">{p.code}</span>
                  <span className="tabular-nums font-semibold">
                    {formatCurrency(p.amount)}
                  </span>
                  <Badge status={p.status} />
                  <span className="text-[#667068]">{p.paymentDate || "—"}</span>
                  {p.notes && (
                    <span className="text-xs text-[#8a9688] w-full">{p.notes}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
