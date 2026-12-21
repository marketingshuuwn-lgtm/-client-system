/**
 * مخزن محلي — وكالة نقرة
 * listPrice = سعر الخدمة | amount = المتفق بعد الخصم
 * activities = زيارات واجتماعات وطلبات (ليست ملاحظات عابرة)
 */

export type Contact = {
  id: number;
  name: string;
  role: string;
  phone: string;
};

export type Client = {
  id: number;
  code: string;
  name: string;
  previousName: string | null;
  firstContactDate: string | null;
  status: string;
  referredById: number | null;
  notes: string | null;
  contacts: Contact[];
  createdAt: string;
  updatedAt: string;
};

export type Service = {
  id: number;
  code: string;
  clientId: number;
  clientName: string;
  title: string;
  /** سعر القائمة / الكتالوج */
  listPrice: number | null;
  /** المتفق مع العميل بعد خصم/عرض */
  amount: number | null;
  approxDuration: string | null;
  deliveryDate: string | null;
  status: string;
  /** سبب الخصم أو سياق الاتفاق */
  dealNote: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Contract = {
  id: number;
  code: string;
  clientId: number;
  clientName: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  amount: number | null;
  /** يوم الاستحقاق الشهري إن وُجد */
  billingDay: number | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Payment = {
  id: number;
  code: string;
  clientId: number;
  clientName: string;
  serviceId: number | null;
  contractId: number | null;
  amount: number;
  paymentDate: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

/** أحداث مهمة — ليست ملاحظة عابرة */
export type Activity = {
  id: number;
  clientId: number;
  clientName: string;
  serviceId: number | null;
  type: "زيارة" | "اجتماع" | "مكالمة" | "طلب" | "ملاحظة";
  date: string | null;
  title: string;
  details: string | null;
  createdAt: string;
};

type StoreData = {
  version: number;
  clients: Client[];
  services: Service[];
  contracts: Contract[];
  payments: Payment[];
  activities: Activity[];
  nextIds: {
    client: number;
    contact: number;
    service: number;
    contract: number;
    payment: number;
    activity: number;
  };
};

const STORAGE_KEY = "naqrah-client-system-v4";
const STORE_VERSION = 4;

function now() {
  return new Date().toISOString();
}

function pad(n: number) {
  return String(n).padStart(4, "0");
}

function defaultSeed(): StoreData {
  const ts = now();
  return {
    version: STORE_VERSION,
    clients: [
      {
        id: 1,
        code: "C-0001",
        name: "نوف الرويلي محل 4",
        previousName: "بصمة إيما",
        firstContactDate: "2026-09-28",
        status: "نشط",
        referredById: null,
        notes: "تغيّر الاسم من بصمة إيما. خصم إحالة سوق لي على باقة ملف+موقع.",
        contacts: [{ id: 1, name: "مصطفى", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 2,
        code: "C-0002",
        name: "مؤسسة سلطان العتيبي الزراعية",
        previousName: null,
        firstContactDate: "2026-09-26",
        status: "نشط",
        referredById: 1,
        notes: "من طرف مصطفى. خصم إحالة. جلب محمود لاحقاً.",
        contacts: [{ id: 2, name: "عبدالرزاق", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 3,
        code: "C-0003",
        name: "مؤسسة سلطانة الزراعية",
        previousName: null,
        firstContactDate: "2026-10-06",
        status: "نشط",
        referredById: 2,
        notes: "من طرف عبدالرزاق. بدأت فحص/إصلاح ثم ملف جديد.",
        contacts: [{ id: 3, name: "ناصر", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 4,
        code: "C-0004",
        name: "سكون كافية",
        previousName: null,
        firstContactDate: "2026-12-07",
        status: "نشط",
        referredById: null,
        notes: "من طرف عمار (يُسجَّل لاحقاً). جاري العمل بعد عرض الخطة.",
        contacts: [
          { id: 4, name: "أمير", role: "مدير العلامة", phone: "" },
          { id: 5, name: "رشا", role: "المالك", phone: "" },
        ],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 5,
        code: "C-0005",
        name: "مؤسسة سلطانة الزراعية فرع 2",
        previousName: null,
        firstContactDate: "2026-10-20",
        status: "نشط",
        referredById: null,
        notes: "أخو ناصر والمسؤول عن الملف لنفسه ولناصر. سوق لي: نادر2 + أحمد أبو ريتاج.",
        contacts: [{ id: 6, name: "نادر1", role: "المسؤول عن الملف", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 6,
        code: "C-0006",
        name: "نوف الرويلي محل 1",
        previousName: null,
        firstContactDate: "2026-11-09",
        status: "نشط",
        referredById: 5,
        notes: null,
        contacts: [{ id: 7, name: "أحمد أبو ريتاج", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 7,
        code: "C-0007",
        name: "مشتل أبوكيان",
        previousName: null,
        firstContactDate: "2026-11-09",
        status: "نشط",
        referredById: 2,
        notes: "من طرف عبدالرزاق. سوق لي: عبدالرحمن، شعبان، السيد هندي.",
        contacts: [{ id: 8, name: "محمود أبوكيان", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 8,
        code: "C-0008",
        name: "شهد الإنجاز الزراعية",
        previousName: null,
        firstContactDate: "2026-11-17",
        status: "نشط",
        referredById: 5,
        notes: "التواصل عبر نادر1.",
        contacts: [{ id: 9, name: "نادر2", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 9,
        code: "C-0009",
        name: "مؤسسة منتهى شبيب العتيبي للتجارة",
        previousName: null,
        firstContactDate: "2026-11-21",
        status: "متوقف",
        referredById: 7,
        notes: "طلب عبر محمود 17/11. وقف الإعلان وإلغاء التعاقد الشهري. إضافي: شكوى جوجل + تصوير ملكية من العميل.",
        contacts: [{ id: 10, name: "عبدالرحمن", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 10,
        code: "C-0010",
        name: "مؤسسة رحاب أحمد الزغبي للتجارة",
        previousName: null,
        firstContactDate: "2026-11-26",
        status: "متوقف",
        referredById: 7,
        notes: "الطلب من محمود 25/11. أُلغيت الخدمة.",
        contacts: [{ id: 11, name: "السيد هندي أبو عمر", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 11,
        code: "C-0011",
        name: "مشتل زراعة نجوم العارض",
        previousName: null,
        firstContactDate: "2026-12-02",
        status: "نشط",
        referredById: 7,
        notes: "مشكلة اختفاء الملف — أُصلح مجدداً مع إعلان جديد.",
        contacts: [{ id: 12, name: "شعبان شحاته", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 12,
        code: "C-0012",
        name: "مشتل المونسية",
        previousName: null,
        firstContactDate: "2026-12-02",
        status: "نشط",
        referredById: null,
        notes: "سوق لي مؤمن علي. دفعات مجدولة يناير 2027.",
        contacts: [{ id: 13, name: "ياسين عبدالوهاب", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 13,
        code: "C-0013",
        name: "مشاتل سبع سنبلات الزراعية",
        previousName: null,
        firstContactDate: "2026-12-07",
        status: "نشط",
        referredById: 12,
        notes: "معالجة ملف قديم مستمرة (تغيير رقم أو حذف).",
        contacts: [{ id: 14, name: "مؤمن علي", role: "جهة التواصل", phone: "" }],
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    services: [
      // مصطفى
      {
        id: 1,
        code: "SC-0001",
        clientId: 1,
        clientName: "نوف الرويلي محل 4",
        title: "ملف تجاري — إنشاء",
        listPrice: 400,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-10-06",
        status: "مكتمل",
        dealNote: "ضمن باقة بعد خصم سوق لي — إجمالي الباقة المتفق 500",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 2,
        code: "SC-0002",
        clientId: 1,
        clientName: "نوف الرويلي محل 4",
        title: "موقع إلكتروني",
        listPrice: 600,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-10-05",
        status: "مكتمل",
        dealNote: "ضمن باقة بعد خصم سوق لي — إجمالي الباقة المتفق 500",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      // عبدالرزاق
      {
        id: 3,
        code: "SC-0003",
        clientId: 2,
        clientName: "مؤسسة سلطان العتيبي الزراعية",
        title: "ملف تجاري — إنشاء",
        listPrice: 400,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-10-05",
        status: "مكتمل",
        dealNote: "خصم إحالة — إجمالي الباقة المتفق 500",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 4,
        code: "SC-0004",
        clientId: 2,
        clientName: "مؤسسة سلطان العتيبي الزراعية",
        title: "موقع إلكتروني",
        listPrice: 600,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-10-04",
        status: "مكتمل",
        dealNote: "خصم إحالة — إجمالي الباقة المتفق 500",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      // ناصر
      {
        id: 5,
        code: "SC-0005",
        clientId: 3,
        clientName: "مؤسسة سلطانة الزراعية",
        title: "ملف تجاري — إنشاء",
        listPrice: 400,
        amount: 250,
        approxDuration: null,
        deliveryDate: null,
        status: "جاري",
        dealNote: null,
        notes: "كانت فحص/إصلاح ثم اتُفق على ملف جديد",
        createdAt: ts,
        updatedAt: ts,
      },
      // سكون
      {
        id: 6,
        code: "SC-0006",
        clientId: 4,
        clientName: "سكون كافية",
        title: "إعلانات / ملف تجاري",
        listPrice: null,
        amount: null,
        approxDuration: null,
        deliveryDate: null,
        status: "جاري",
        dealNote: null,
        notes: "عربون 170 — جاري بعد عرض الخطة",
        createdAt: ts,
        updatedAt: ts,
      },
      // نادر1
      {
        id: 7,
        code: "SC-0007",
        clientId: 5,
        clientName: "مؤسسة سلطانة الزراعية فرع 2",
        title: "ملف تجاري — معالجة / إصلاح",
        listPrice: 250,
        amount: 100,
        approxDuration: null,
        deliveryDate: "2026-10-25",
        status: "مكتمل",
        dealNote: "تعديل رقم ملف تجاري",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      // أحمد
      {
        id: 8,
        code: "SC-0008",
        clientId: 6,
        clientName: "نوف الرويلي محل 1",
        title: "حساب إعلاني وإعلان",
        listPrice: 250,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-11-09",
        status: "مكتمل",
        dealNote: null,
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      // محمود
      {
        id: 9,
        code: "SC-0009",
        clientId: 7,
        clientName: "مشتل أبوكيان",
        title: "حساب إعلاني وإعلان",
        listPrice: 250,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-11-09",
        status: "مكتمل",
        dealNote: null,
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      // نادر2
      {
        id: 10,
        code: "SC-0010",
        clientId: 8,
        clientName: "شهد الإنجاز الزراعية",
        title: "إعلان + حذف حسابات قديمة",
        listPrice: 150,
        amount: 150,
        approxDuration: null,
        deliveryDate: "2026-11-18",
        status: "مكتمل",
        dealNote: null,
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      // عبدالرحمن
      {
        id: 11,
        code: "SC-0011",
        clientId: 9,
        clientName: "مؤسسة منتهى شبيب العتيبي للتجارة",
        title: "ملف تجاري — إنشاء",
        listPrice: 250,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-11-27",
        status: "مكتمل",
        dealNote: "مع الإعلان — إجمالي متفق 400",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 12,
        code: "SC-0012",
        clientId: 9,
        clientName: "مؤسسة منتهى شبيب العتيبي للتجارة",
        title: "حساب إعلاني وإعلان",
        listPrice: 250,
        amount: 150,
        approxDuration: null,
        deliveryDate: "2026-11-27",
        status: "ملغي",
        dealNote: "خصم إحالة محمود — ضمن إجمالي 400 ثم أُلغي الإعلان",
        notes: "رفع شكوى لجوجل + تصوير ملكية من العميل",
        createdAt: ts,
        updatedAt: ts,
      },
      // هندي
      {
        id: 13,
        code: "SC-0013",
        clientId: 10,
        clientName: "مؤسسة رحاب أحمد الزغبي للتجارة",
        title: "حساب إعلاني وإعلان",
        listPrice: 250,
        amount: 150,
        approxDuration: null,
        deliveryDate: "2026-11-25",
        status: "ملغي",
        dealNote: "دُفع 150 ثم أُلغيت الخدمة",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      // شعبان
      {
        id: 14,
        code: "SC-0014",
        clientId: 11,
        clientName: "مشتل زراعة نجوم العارض",
        title: "ملف تجاري — معالجة / إصلاح",
        listPrice: 150,
        amount: 150,
        approxDuration: null,
        deliveryDate: "2026-12-03",
        status: "مكتمل",
        dealNote: null,
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 15,
        code: "SC-0015",
        clientId: 11,
        clientName: "مشتل زراعة نجوم العارض",
        title: "حساب إعلاني وإعلان",
        listPrice: 250,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-12-03",
        status: "مكتمل",
        dealNote: null,
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 16,
        code: "SC-0016",
        clientId: 11,
        clientName: "مشتل زراعة نجوم العارض",
        title: "إصلاح ملف + رفع تعليق وإعلان جديد",
        listPrice: 300,
        amount: 300,
        approxDuration: null,
        deliveryDate: "2026-12-11",
        status: "مكتمل",
        dealNote: "150 إصلاح + 150 رفع تعليق وإعلان",
        notes: "بعد اختفاء الملف ومشكلة الإعلان",
        createdAt: ts,
        updatedAt: ts,
      },
      // ياسين
      {
        id: 17,
        code: "SC-0017",
        clientId: 12,
        clientName: "مشتل المونسية",
        title: "حساب إعلاني وإعلان",
        listPrice: 250,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-12-03",
        status: "مكتمل",
        dealNote: null,
        notes: "متبقي 100 مستحق 5/1/2027",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 18,
        code: "SC-0018",
        clientId: 12,
        clientName: "مشتل المونسية",
        title: "موقع إلكتروني",
        listPrice: 650,
        amount: 400,
        approxDuration: null,
        deliveryDate: "2026-12-12",
        status: "مكتمل",
        dealNote: "خصم سوق لي من 650 إلى 400",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      // مؤمن
      {
        id: 19,
        code: "SC-0019",
        clientId: 13,
        clientName: "مشاتل سبع سنبلات الزراعية",
        title: "ملف تجاري — إنشاء",
        listPrice: 250,
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-12-20",
        status: "جاري",
        dealNote: null,
        notes: "تسليم أولي 14/12 — نهائي 20/12. متابعة ملف قديم مستمرة.",
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    contracts: [
      {
        id: 1,
        code: "CT-0001",
        clientId: 6,
        clientName: "نوف الرويلي محل 1",
        title: "متابعة شهرية للإعلان",
        startDate: "2026-11-09",
        endDate: null,
        amount: 150,
        billingDay: 9,
        status: "جاري",
        notes: "يُدفع كل يوم 9 من كل شهر",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 2,
        code: "CT-0002",
        clientId: 7,
        clientName: "مشتل أبوكيان",
        title: "متابعة شهرية للإعلان",
        startDate: "2026-11-09",
        endDate: null,
        amount: 150,
        billingDay: 1,
        status: "جاري",
        notes: "يُدفع كل يوم 1 من كل شهر",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 3,
        code: "CT-0003",
        clientId: 9,
        clientName: "مؤسسة منتهى شبيب العتيبي للتجارة",
        title: "متابعة شهرية للإعلان",
        startDate: "2026-11-27",
        endDate: "2026-11-27",
        amount: 150,
        billingDay: 20,
        status: "ملغي",
        notes: "أُلغي مع وقف الإعلان",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 4,
        code: "CT-0004",
        clientId: 11,
        clientName: "مشتل زراعة نجوم العارض",
        title: "متابعة شهرية للإعلان",
        startDate: "2026-12-03",
        endDate: null,
        amount: 150,
        billingDay: 6,
        status: "جاري",
        notes: "يُدفع كل يوم 6 من كل شهر",
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    payments: [
      {
        id: 1,
        code: "P-0001",
        clientId: 1,
        clientName: "نوف الرويلي محل 4",
        serviceId: null,
        contractId: null,
        amount: 500,
        paymentDate: "2026-10-08",
        status: "مسددة",
        notes: "إجمالي الباقة بعد الخصم",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 2,
        code: "P-0002",
        clientId: 2,
        clientName: "مؤسسة سلطان العتيبي الزراعية",
        serviceId: null,
        contractId: null,
        amount: 250,
        paymentDate: "2026-09-30",
        status: "مسددة",
        notes: "عربون",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 3,
        code: "P-0003",
        clientId: 2,
        clientName: "مؤسسة سلطان العتيبي الزراعية",
        serviceId: null,
        contractId: null,
        amount: 250,
        paymentDate: "2026-10-08",
        status: "مسددة",
        notes: "دفعة متممة",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 4,
        code: "P-0004",
        clientId: 3,
        clientName: "مؤسسة سلطانة الزراعية",
        serviceId: 5,
        contractId: null,
        amount: 150,
        paymentDate: "2026-10-22",
        status: "مسددة",
        notes: "عربون",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 5,
        code: "P-0005",
        clientId: 3,
        clientName: "مؤسسة سلطانة الزراعية",
        serviceId: 5,
        contractId: null,
        amount: 100,
        paymentDate: null,
        status: "مطلوبة",
        notes: "باقي المتفق 250",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 6,
        code: "P-0006",
        clientId: 4,
        clientName: "سكون كافية",
        serviceId: 6,
        contractId: null,
        amount: 170,
        paymentDate: "2026-12-17",
        status: "مسددة",
        notes: "عربون",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 7,
        code: "P-0007",
        clientId: 5,
        clientName: "مؤسسة سلطانة الزراعية فرع 2",
        serviceId: 7,
        contractId: null,
        amount: 100,
        paymentDate: "2026-10-25",
        status: "مسددة",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 8,
        code: "P-0008",
        clientId: 6,
        clientName: "نوف الرويلي محل 1",
        serviceId: 8,
        contractId: null,
        amount: 250,
        paymentDate: "2026-11-10",
        status: "مسددة",
        notes: "جزء من إيصال مشترك 500 مع محمود",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 9,
        code: "P-0009",
        clientId: 7,
        clientName: "مشتل أبوكيان",
        serviceId: 9,
        contractId: null,
        amount: 250,
        paymentDate: "2026-11-10",
        status: "مسددة",
        notes: "جزء من إيصال مشترك 500 مع أحمد",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 10,
        code: "P-0010",
        clientId: 8,
        clientName: "شهد الإنجاز الزراعية",
        serviceId: 10,
        contractId: null,
        amount: 150,
        paymentDate: "2026-11-18",
        status: "مسددة",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 11,
        code: "P-0011",
        clientId: 9,
        clientName: "مؤسسة منتهى شبيب العتيبي للتجارة",
        serviceId: null,
        contractId: null,
        amount: 400,
        paymentDate: "2026-11-29",
        status: "مسددة",
        notes: "ملف + إعلان بعد الخصم",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 12,
        code: "P-0012",
        clientId: 10,
        clientName: "مؤسسة رحاب أحمد الزغبي للتجارة",
        serviceId: 13,
        contractId: null,
        amount: 150,
        paymentDate: "2026-11-29",
        status: "مسددة",
        notes: "ثم أُلغيت الخدمة",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 13,
        code: "P-0013",
        clientId: 11,
        clientName: "مشتل زراعة نجوم العارض",
        serviceId: null,
        contractId: null,
        amount: 250,
        paymentDate: "2026-12-02",
        status: "مسددة",
        notes: "دفعة أولى",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 14,
        code: "P-0014",
        clientId: 11,
        clientName: "مشتل زراعة نجوم العارض",
        serviceId: 16,
        contractId: null,
        amount: 300,
        paymentDate: "2026-12-11",
        status: "مسددة",
        notes: "إصلاح + رفع تعليق وإعلان",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 15,
        code: "P-0015",
        clientId: 12,
        clientName: "مشتل المونسية",
        serviceId: 17,
        contractId: null,
        amount: 150,
        paymentDate: "2026-12-03",
        status: "مسددة",
        notes: "جزء من الإعلان",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 16,
        code: "P-0016",
        clientId: 12,
        clientName: "مشتل المونسية",
        serviceId: 17,
        contractId: null,
        amount: 100,
        paymentDate: "2027-01-05",
        status: "مطلوبة",
        notes: "باقي الإعلان — مع 250 من الموقع في نفس اليوم",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 17,
        code: "P-0017",
        clientId: 12,
        clientName: "مشتل المونسية",
        serviceId: 18,
        contractId: null,
        amount: 250,
        paymentDate: "2027-01-05",
        status: "مطلوبة",
        notes: "جزء من الموقع",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 18,
        code: "P-0018",
        clientId: 12,
        clientName: "مشتل المونسية",
        serviceId: 18,
        contractId: null,
        amount: 250,
        paymentDate: "2027-01-15",
        status: "مطلوبة",
        notes: "متبقي الموقع",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 19,
        code: "P-0019",
        clientId: 13,
        clientName: "مشاتل سبع سنبلات الزراعية",
        serviceId: 19,
        contractId: null,
        amount: 100,
        paymentDate: "2026-12-09",
        status: "مسددة",
        notes: "عربون",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 20,
        code: "P-0020",
        clientId: 13,
        clientName: "مشاتل سبع سنبلات الزراعية",
        serviceId: 19,
        contractId: null,
        amount: 150,
        paymentDate: "2026-12-21",
        status: "مسددة",
        notes: "متمم",
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    activities: [
      {
        id: 1,
        clientId: 4,
        clientName: "سكون كافية",
        serviceId: 6,
        type: "مكالمة",
        date: "2026-12-07",
        title: "مكالمة عرض خدمات 20 دقيقة",
        details: null,
        createdAt: ts,
      },
      {
        id: 2,
        clientId: 4,
        clientName: "سكون كافية",
        serviceId: 6,
        type: "اجتماع",
        date: "2026-12-09",
        title: "اجتماع ساعتين",
        details: null,
        createdAt: ts,
      },
      {
        id: 3,
        clientId: 4,
        clientName: "سكون كافية",
        serviceId: 6,
        type: "طلب",
        date: "2026-12-16",
        title: "عرض خطة",
        details: null,
        createdAt: ts,
      },
      {
        id: 4,
        clientId: 13,
        clientName: "مشاتل سبع سنبلات الزراعية",
        serviceId: 19,
        type: "زيارة",
        date: "2026-12-14",
        title: "زيارة وتصوير",
        details: "مع معالجة ملف قديم — العمل ما زال قائماً",
        createdAt: ts,
      },
      {
        id: 5,
        clientId: 9,
        clientName: "مؤسسة منتهى شبيب العتيبي للتجارة",
        serviceId: 12,
        type: "طلب",
        date: "2026-11-17",
        title: "طلب الخدمة عبر محمود",
        details: null,
        createdAt: ts,
      },
      {
        id: 6,
        clientId: 10,
        clientName: "مؤسسة رحاب أحمد الزغبي للتجارة",
        serviceId: 13,
        type: "طلب",
        date: "2026-11-25",
        title: "طلب عبر محمود",
        details: null,
        createdAt: ts,
      },
    ],
    nextIds: {
      client: 14,
      contact: 15,
      service: 20,
      contract: 5,
      payment: 21,
      activity: 7,
    },
  };
}

function load(): StoreData {
  if (typeof window === "undefined") return defaultSeed();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = defaultSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const data = JSON.parse(raw) as StoreData;
    if (!data.version || data.version < STORE_VERSION) {
      const seed = defaultSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    if (!data.activities) data.activities = [];
    return data;
  } catch {
    return defaultSeed();
  }
}

function save(data: StoreData) {
  if (typeof window === "undefined") return;
  data.version = STORE_VERSION;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getReferralCount(clientId: number): number {
  return load().clients.filter((c) => c.referredById === clientId).length;
}

export function getClients(): Client[] {
  return load().clients.slice().sort((a, b) => b.id - a.id);
}

export function getClient(id: number): Client | null {
  return load().clients.find((c) => c.id === id) || null;
}

export function createClient(
  input: Omit<Client, "id" | "code" | "createdAt" | "updatedAt">
): Client {
  const data = load();
  const id = data.nextIds.client++;
  const contacts = (input.contacts || []).map((c) => ({
    ...c,
    id: c.id && c.id > 0 ? c.id : data.nextIds.contact++,
  }));
  const client: Client = {
    ...input,
    id,
    code: `C-${pad(id)}`,
    contacts,
    createdAt: now(),
    updatedAt: now(),
  };
  data.clients.push(client);
  save(data);
  return client;
}

export function updateClient(
  id: number,
  input: Partial<Omit<Client, "id" | "code" | "createdAt">>
): Client | null {
  const data = load();
  const idx = data.clients.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  let contacts = input.contacts ?? data.clients[idx].contacts;
  contacts = contacts.map((c) =>
    c.id && c.id > 0 ? c : { ...c, id: data.nextIds.contact++ }
  );
  const updated: Client = {
    ...data.clients[idx],
    ...input,
    contacts,
    updatedAt: now(),
  };
  data.clients[idx] = updated;
  const name = updated.name;
  data.services.forEach((s) => {
    if (s.clientId === id) s.clientName = name;
  });
  data.contracts.forEach((c) => {
    if (c.clientId === id) c.clientName = name;
  });
  data.payments.forEach((p) => {
    if (p.clientId === id) p.clientName = name;
  });
  data.activities.forEach((a) => {
    if (a.clientId === id) a.clientName = name;
  });
  save(data);
  return updated;
}

export function deleteClient(id: number): boolean {
  const data = load();
  data.clients = data.clients.filter((c) => c.id !== id);
  data.clients.forEach((c) => {
    if (c.referredById === id) c.referredById = null;
  });
  data.services = data.services.filter((s) => s.clientId !== id);
  data.contracts = data.contracts.filter((c) => c.clientId !== id);
  data.payments = data.payments.filter((p) => p.clientId !== id);
  data.activities = data.activities.filter((a) => a.clientId !== id);
  save(data);
  return true;
}

export function getServices(): Service[] {
  return load().services.slice().sort((a, b) => b.id - a.id);
}

export function getService(id: number): Service | null {
  return load().services.find((s) => s.id === id) || null;
}

export function getServicesByClient(clientId: number): Service[] {
  return load()
    .services.filter((s) => s.clientId === clientId)
    .sort((a, b) => b.id - a.id);
}

export function createService(
  input: Omit<Service, "id" | "code" | "createdAt" | "updatedAt" | "clientName"> & {
    clientId: number;
  }
): Service | null {
  const data = load();
  const client = data.clients.find((c) => c.id === input.clientId);
  if (!client) return null;
  const id = data.nextIds.service++;
  const service: Service = {
    listPrice: input.listPrice ?? null,
    amount: input.amount ?? null,
    approxDuration: input.approxDuration ?? null,
    deliveryDate: input.deliveryDate ?? null,
    dealNote: input.dealNote ?? null,
    notes: input.notes ?? null,
    status: input.status || "جاري",
    title: input.title,
    clientId: input.clientId,
    id,
    code: `SC-${pad(id)}`,
    clientName: client.name,
    createdAt: now(),
    updatedAt: now(),
  };
  data.services.push(service);
  save(data);
  return service;
}

export function updateService(
  id: number,
  input: Partial<Omit<Service, "id" | "code" | "createdAt">> & { clientId?: number }
): Service | null {
  const data = load();
  const idx = data.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  let clientName = data.services[idx].clientName;
  if (input.clientId) {
    const client = data.clients.find((c) => c.id === input.clientId);
    if (!client) return null;
    clientName = client.name;
  }
  data.services[idx] = {
    ...data.services[idx],
    ...input,
    clientName,
    updatedAt: now(),
  };
  save(data);
  return data.services[idx];
}

export function deleteService(id: number): boolean {
  const data = load();
  data.services = data.services.filter((s) => s.id !== id);
  data.payments.forEach((p) => {
    if (p.serviceId === id) p.serviceId = null;
  });
  data.activities.forEach((a) => {
    if (a.serviceId === id) a.serviceId = null;
  });
  save(data);
  return true;
}

export function getContracts(): Contract[] {
  return load().contracts.slice().sort((a, b) => b.id - a.id);
}

export function createContract(
  input: Omit<Contract, "id" | "code" | "createdAt" | "updatedAt" | "clientName"> & {
    clientId: number;
  }
): Contract | null {
  const data = load();
  const client = data.clients.find((c) => c.id === input.clientId);
  if (!client) return null;
  const id = data.nextIds.contract++;
  const contract: Contract = {
    ...input,
    billingDay: input.billingDay ?? null,
    id,
    code: `CT-${pad(id)}`,
    clientName: client.name,
    createdAt: now(),
    updatedAt: now(),
  };
  data.contracts.push(contract);
  save(data);
  return contract;
}

export function updateContract(
  id: number,
  input: Partial<Omit<Contract, "id" | "code" | "createdAt">> & { clientId?: number }
): Contract | null {
  const data = load();
  const idx = data.contracts.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  let clientName = data.contracts[idx].clientName;
  if (input.clientId) {
    const client = data.clients.find((c) => c.id === input.clientId);
    if (!client) return null;
    clientName = client.name;
  }
  data.contracts[idx] = {
    ...data.contracts[idx],
    ...input,
    clientName,
    updatedAt: now(),
  };
  save(data);
  return data.contracts[idx];
}

export function deleteContract(id: number): boolean {
  const data = load();
  data.contracts = data.contracts.filter((c) => c.id !== id);
  data.payments.forEach((p) => {
    if (p.contractId === id) p.contractId = null;
  });
  save(data);
  return true;
}

export function getPayments(): Payment[] {
  return load().payments.slice().sort((a, b) => b.id - a.id);
}

export function getPaymentsByService(serviceId: number): Payment[] {
  return load()
    .payments.filter((p) => p.serviceId === serviceId)
    .sort((a, b) => b.id - a.id);
}

export function createPayment(
  input: Omit<Payment, "id" | "code" | "createdAt" | "updatedAt" | "clientName"> & {
    clientId: number;
  }
): Payment | null {
  const data = load();
  const client = data.clients.find((c) => c.id === input.clientId);
  if (!client) return null;
  const id = data.nextIds.payment++;
  const payment: Payment = {
    ...input,
    id,
    code: `P-${pad(id)}`,
    clientName: client.name,
    amount: input.amount ?? 0,
    createdAt: now(),
    updatedAt: now(),
  };
  data.payments.push(payment);
  save(data);
  return payment;
}

export function updatePayment(
  id: number,
  input: Partial<Omit<Payment, "id" | "code" | "createdAt">> & { clientId?: number }
): Payment | null {
  const data = load();
  const idx = data.payments.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  let clientName = data.payments[idx].clientName;
  if (input.clientId) {
    const client = data.clients.find((c) => c.id === input.clientId);
    if (!client) return null;
    clientName = client.name;
  }
  data.payments[idx] = {
    ...data.payments[idx],
    ...input,
    clientName,
    updatedAt: now(),
  };
  save(data);
  return data.payments[idx];
}

export function deletePayment(id: number): boolean {
  const data = load();
  data.payments = data.payments.filter((p) => p.id !== id);
  save(data);
  return true;
}

export function getActivities(clientId?: number): Activity[] {
  const list = load().activities;
  const filtered = clientId ? list.filter((a) => a.clientId === clientId) : list;
  return filtered.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export function getActivitiesByService(serviceId: number): Activity[] {
  return load()
    .activities.filter((a) => a.serviceId === serviceId)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export function createActivity(
  input: Omit<Activity, "id" | "createdAt" | "clientName"> & { clientId: number }
): Activity | null {
  const data = load();
  const client = data.clients.find((c) => c.id === input.clientId);
  if (!client) return null;
  if (!data.nextIds.activity) data.nextIds.activity = 1;
  const id = data.nextIds.activity++;
  const activity: Activity = {
    ...input,
    id,
    clientName: client.name,
    createdAt: now(),
  };
  data.activities.push(activity);
  save(data);
  return activity;
}

export function deleteActivity(id: number): boolean {
  const data = load();
  data.activities = data.activities.filter((a) => a.id !== id);
  save(data);
  return true;
}

export function getDashboardStats() {
  const data = load();
  const paidStatuses = ["مسددة", "بدون إيصال"];
  const totalPaid = data.payments
    .filter((p) => paidStatuses.includes(p.status))
    .reduce((s, p) => s + (p.amount || 0), 0);
  const totalRequired = data.payments
    .filter((p) => p.status === "مطلوبة")
    .reduce((s, p) => s + (p.amount || 0), 0);
  const totalWaiting = data.payments
    .filter((p) => p.status === "منتظرة")
    .reduce((s, p) => s + (p.amount || 0), 0);
  const agreedServices = data.services.reduce((s, x) => s + (x.amount || 0), 0);
  const listServices = data.services.reduce((s, x) => s + (x.listPrice || 0), 0);
  return {
    clients: data.clients.length,
    activeClients: data.clients.filter((c) => c.status === "نشط").length,
    services: data.services.length,
    ongoingServices: data.services.filter((s) => s.status === "جاري").length,
    contracts: data.contracts.length,
    paymentsCount: data.payments.length,
    totalPaid,
    totalRequired,
    totalWaiting,
    requiredCount: data.payments.filter((p) => p.status === "مطلوبة").length,
    agreedServices,
    listServices,
  };
}

export function resetStore() {
  const seed = defaultSeed();
  save(seed);
  return seed;
}
