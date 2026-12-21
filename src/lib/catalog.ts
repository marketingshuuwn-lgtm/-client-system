/**
 * دليل الخدمات والتسعير — قابل للتحرير محلياً
 */

export type ServiceKind = "رئيسية" | "إضافية";

export type CatalogItem = {
  id: string;
  section: string;
  name: string;
  price: number;
  kind: ServiceKind;
  unit?: string;
  note?: string;
};

export const ADDON_DISCOUNT_PERCENT = 15;

export function priceAfterAddonDiscount(price: number): number {
  return Math.round(price * (1 - ADDON_DISCOUNT_PERCENT / 100));
}

const CATALOG_KEY = "naqrah-service-catalog-v1";

export const DEFAULT_CATALOG: CatalogItem[] = [
  {
    id: "web-profile",
    section: "الموقع",
    name: "موقع تعريفي",
    price: 1400,
    kind: "رئيسية",
    note: "نطاق مكتوب عند البيع",
  },
  {
    id: "web-landing",
    section: "الموقع",
    name: "موقع هبوط",
    price: 600,
    kind: "رئيسية",
  },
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
  {
    id: "ad-account",
    section: "الإعلان",
    name: "حساب إعلاني وإعلان",
    price: 250,
    kind: "رئيسية",
  },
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
  {
    id: "ad-monthly",
    section: "الإعلان",
    name: "متابعة شهرية للإعلان",
    price: 150,
    kind: "رئيسية",
    unit: "شهرياً",
  },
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

/** للتوافق مع الاستيرادات القديمة */
export const SERVICE_CATALOG = DEFAULT_CATALOG;

function canStore() {
  return typeof window !== "undefined";
}

export function getCatalog(): CatalogItem[] {
  if (!canStore()) return DEFAULT_CATALOG.map((x) => ({ ...x }));
  try {
    const raw = localStorage.getItem(CATALOG_KEY);
    if (!raw) {
      localStorage.setItem(CATALOG_KEY, JSON.stringify(DEFAULT_CATALOG));
      return DEFAULT_CATALOG.map((x) => ({ ...x }));
    }
    const list = JSON.parse(raw) as CatalogItem[];
    if (!Array.isArray(list) || list.length === 0) {
      localStorage.setItem(CATALOG_KEY, JSON.stringify(DEFAULT_CATALOG));
      return DEFAULT_CATALOG.map((x) => ({ ...x }));
    }
    return list;
  } catch {
    return DEFAULT_CATALOG.map((x) => ({ ...x }));
  }
}

function persist(list: CatalogItem[]) {
  if (!canStore()) return;
  localStorage.setItem(CATALOG_KEY, JSON.stringify(list));
}

export function saveCatalog(list: CatalogItem[]) {
  persist(list);
  return list;
}

export function upsertCatalogItem(item: CatalogItem): CatalogItem[] {
  const list = getCatalog();
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.push(item);
  persist(list);
  return list;
}

export function deleteCatalogItem(id: string): CatalogItem[] {
  const list = getCatalog().filter((x) => x.id !== id);
  persist(list);
  return list;
}

export function resetCatalog(): CatalogItem[] {
  persist(DEFAULT_CATALOG);
  return DEFAULT_CATALOG.map((x) => ({ ...x }));
}

export function getCatalogSections(list?: CatalogItem[]): string[] {
  const src = list || getCatalog();
  return Array.from(new Set(src.map((i) => i.section)));
}

export function getCatalogBySection(section: string, list?: CatalogItem[]): CatalogItem[] {
  const src = list || getCatalog();
  return src.filter((i) => i.section === section);
}

export function findCatalogItem(id: string, list?: CatalogItem[]): CatalogItem | undefined {
  const src = list || getCatalog();
  return src.find((i) => i.id === id);
}

export function newCatalogId(): string {
  return `custom-${Date.now().toString(36)}`;
}
