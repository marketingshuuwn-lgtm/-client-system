/**
 * مخزن محلي (localStorage) — نظام إدارة عملاء وكالة نقرة
 * العميل = الجهة، وتحته جهات التواصل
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
  amount: number | null;
  /** مدة تقريبية للتنفيذ (نص حر مثل: 3–5 أيام) */
  approxDuration: string | null;
  deliveryDate: string | null;
  status: string;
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

type StoreData = {
  version: number;
  clients: Client[];
  services: Service[];
  contracts: Contract[];
  payments: Payment[];
  nextIds: {
    client: number;
    contact: number;
    service: number;
    contract: number;
    payment: number;
  };
};

const STORAGE_KEY = "naqrah-client-system-v3";
const STORE_VERSION = 3;

function now() {
  return new Date().toISOString();
}

function pad(n: number) {
  return String(n).padStart(4, "0");
}

/** بيانات حقيقية من السجل الورقي — بدون بيانات تجريبية */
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
        notes:
          "تغيّر الاسم التجاري من بصمة إيما. خصم إحالة سوق لي — إجمالي المتفق بعد الخصم 500 بدل 850 (ملف 250 + موقع 600).",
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
        notes: "من طرف مصطفى. خصم إحالة — الإجمالي بعد الخصم 500. جلب عميلاً إضافياً (ناصر).",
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
        notes: "من طرف عبدالرزاق. بدأت كفحص/إصلاح ملف ثم صارت ملف تجاري جديد — الإجمالي 250.",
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
        notes:
          "من طرف عمار (يُسجَّل لاحقاً). تواصل 7/12 + مكالمة عرض 20 د. اجتماع 9/12 ساعتين. تواصل مع رشا 10/12. عرض خطة 16/12. جاري العمل.",
        contacts: [
          { id: 4, name: "أمير", role: "مدير العلامة", phone: "" },
          { id: 5, name: "رشا", role: "المالك", phone: "" },
        ],
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    services: [
      {
        id: 1,
        code: "SC-0001",
        clientId: 1,
        clientName: "نوف الرويلي محل 4",
        title: "ملف تجاري على جوجل",
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-10-06",
        status: "مكتمل",
        notes: "ضمن اتفاق إجمالي بعد الخصم 500 مع الموقع",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 2,
        code: "SC-0002",
        clientId: 1,
        clientName: "نوف الرويلي محل 4",
        title: "موقع إلكتروني",
        amount: 600,
        approxDuration: null,
        deliveryDate: "2026-10-05",
        status: "مكتمل",
        notes: "ضمن اتفاق إجمالي بعد الخصم 500 مع الملف",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 3,
        code: "SC-0003",
        clientId: 2,
        clientName: "مؤسسة سلطان العتيبي الزراعية",
        title: "ملف تجاري على جوجل",
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-10-05",
        status: "مكتمل",
        notes: "ضمن اتفاق بعد الخصم 500 مع الموقع",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 4,
        code: "SC-0004",
        clientId: 2,
        clientName: "مؤسسة سلطان العتيبي الزراعية",
        title: "موقع إلكتروني",
        amount: 250,
        approxDuration: null,
        deliveryDate: "2026-10-04",
        status: "مكتمل",
        notes: "ضمن اتفاق بعد الخصم 500 مع الملف",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 5,
        code: "SC-0005",
        clientId: 3,
        clientName: "مؤسسة سلطانة الزراعية",
        title: "ملف تجاري جديد",
        amount: 250,
        approxDuration: null,
        deliveryDate: null,
        status: "جاري",
        notes: "كانت فحص/إصلاح ملف (100–150) ثم اتُفق على ملف تجاري جديد — 250",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 6,
        code: "SC-0006",
        clientId: 4,
        clientName: "سكون كافية",
        title: "إعلانات / ملف تجاري",
        amount: null,
        approxDuration: null,
        deliveryDate: null,
        status: "جاري",
        notes: "عربون 170 — جاري العمل بعد عرض الخطة 16/12",
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    contracts: [],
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
        notes: "الإجمالي بعد خصم الإحالة",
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
        notes: "باقي المتفق (250) — دفعة بدون توثيق إيصال بعد",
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
    ],
    nextIds: { client: 5, contact: 6, service: 7, contract: 1, payment: 7 },
  };
}

function normalizeService(s: Partial<Service> & { id: number }): Service {
  return {
    id: s.id,
    code: s.code || `SC-${pad(s.id)}`,
    clientId: s.clientId || 0,
    clientName: s.clientName || "",
    title: s.title || "",
    amount: s.amount ?? null,
    approxDuration: s.approxDuration ?? null,
    deliveryDate: s.deliveryDate ?? null,
    status: s.status || "جاري",
    notes: s.notes ?? null,
    createdAt: s.createdAt || now(),
    updatedAt: s.updatedAt || now(),
  };
}

function load(): StoreData {
  if (typeof window === "undefined") return defaultSeed();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // ترقية من v2 إن وُجد
      const legacy = localStorage.getItem("naqrah-client-system-v2");
      if (legacy) {
        const old = JSON.parse(legacy) as StoreData;
        old.version = STORE_VERSION;
        old.services = (old.services || []).map((s) =>
          normalizeService({ ...s, approxDuration: (s as Service).approxDuration })
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(old));
        return old;
      }
      const seed = defaultSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const data = JSON.parse(raw) as StoreData;
    if (!data.version || data.version < STORE_VERSION) {
      data.version = STORE_VERSION;
      data.services = (data.services || []).map((s) => normalizeService(s));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
    data.services = (data.services || []).map((s) => normalizeService(s));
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
  data.services.forEach((s) => {
    if (s.clientId === id) s.clientName = updated.name;
  });
  data.contracts.forEach((c) => {
    if (c.clientId === id) c.clientName = updated.name;
  });
  data.payments.forEach((p) => {
    if (p.clientId === id) p.clientName = updated.name;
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
  save(data);
  return true;
}

export function getServices(): Service[] {
  return load().services.slice().sort((a, b) => b.id - a.id);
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
    ...input,
    approxDuration: input.approxDuration ?? null,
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
  };
}

export function resetStore() {
  const seed = defaultSeed();
  save(seed);
  return seed;
}
