/**
 * دليل الخدمات والتسعير — وكالة نقرة
 * استراتيجية المرحلة (حتى أبريل 2027): حجم صفقات مع محلات ومشاريع صغيرة
 * خدمة رئيسية / خدمة إضافية — خصم 15٪ على الإضافية مع رئيسية
 */

export type ServiceKind = "رئيسية" | "إضافية";

export type CatalogItem = {
  id: string;
  section: string;
  name: string;
  price: number;
  kind: ServiceKind;
  /** مثل: سنوياً */
  unit?: string;
  note?: string;
};

/** نسبة خصم الخدمة الإضافية عند وجود خدمة رئيسية */
export const ADDON_DISCOUNT_PERCENT = 15;

export function priceAfterAddonDiscount(price: number): number {
  return Math.round(price * (1 - ADDON_DISCOUNT_PERCENT / 100));
}

export const SERVICE_CATALOG: CatalogItem[] = [
  // —— الموقع ——
  {
    id: "web-profile",
    section: "الموقع",
    name: "موقع تعريفي",
    price: 1400,
    kind: "رئيسية",
    note: "نطاق مكتوب عند البيع: عدد الصفحات، جولات التعديل، مدة التسليم، وما خارج السعر",
  },
  {
    id: "web-landing",
    section: "الموقع",
    name: "موقع هبوط",
    price: 600,
    kind: "رئيسية",
    note: "نطاق مكتوب عند البيع: صفحة واحدة، جولات التعديل، مدة التسليم، وما خارج السعر",
  },

  // —— الملف التجاري ——
  {
    id: "gbp-create",
    section: "الملف التجاري",
    name: "ملف تجاري — إنشاء",
    price: 400,
    kind: "رئيسية",
  },
  {
    id: "gbp-manage",
    section: "الملف التجاري",
    name: "ملف تجاري — إدارة",
    price: 500,
    kind: "رئيسية",
  },
  {
    id: "gbp-fix",
    section: "الملف التجاري",
    name: "ملف تجاري — معالجة / إصلاح",
    price: 250,
    kind: "رئيسية",
  },

  // —— الإعلان ——
  {
    id: "ad-google",
    section: "الإعلان",
    name: "إعلان جوجل",
    price: 400,
    kind: "رئيسية",
  },
  {
    id: "ad-whatsapp",
    section: "الإعلان",
    name: "إعلان واتساب",
    price: 400,
    kind: "رئيسية",
  },

  // —— خدمات إضافية (خصم 15٪ مع خدمة رئيسية) ——
  {
    id: "addon-hosting",
    section: "خدمات إضافية",
    name: "استضافة",
    price: 600,
    kind: "إضافية",
    unit: "سنوياً",
  },
  {
    id: "addon-domain",
    section: "خدمات إضافية",
    name: "نطاق",
    price: 150,
    kind: "إضافية",
    unit: "سنوياً",
  },
  {
    id: "addon-verify",
    section: "خدمات إضافية",
    name: "توثيق ملف تجاري / واتساب",
    price: 200,
    kind: "إضافية",
  },
  {
    id: "addon-photo",
    section: "خدمات إضافية",
    name: "جلسة تصوير",
    price: 1200,
    kind: "إضافية",
  },
  {
    id: "addon-ad",
    section: "خدمات إضافية",
    name: "إعلان",
    price: 400,
    kind: "إضافية",
  },
  {
    id: "addon-video",
    section: "خدمات إضافية",
    name: "فيديو إعلاني",
    price: 800,
    kind: "إضافية",
  },
  {
    id: "addon-followup",
    section: "خدمات إضافية",
    name: "إدارة ومتابعة",
    price: 500,
    kind: "إضافية",
  },
];

export function getCatalogSections(): string[] {
  const set = new Set(SERVICE_CATALOG.map((i) => i.section));
  return Array.from(set);
}

export function getCatalogBySection(section: string): CatalogItem[] {
  return SERVICE_CATALOG.filter((i) => i.section === section);
}

export function findCatalogItem(id: string): CatalogItem | undefined {
  return SERVICE_CATALOG.find((i) => i.id === id);
}
