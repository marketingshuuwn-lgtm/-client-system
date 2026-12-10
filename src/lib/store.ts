/**
 * Client-side data store using localStorage.
 * Works on Vercel without any server database.
 */

export type Client = {
  id: number;
  code: string;
  name: string;
  organization: string | null;
  phone: string | null;
  email: string | null;
  firstContactDate: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Service = {
  id: number;
  code: string;
  clientId: number;
  clientName: string;
  recordType: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  durationMonths: number | null;
  totalValue: number | null;
  paymentMethod: string;
  expectedPayments: number | null;
  status: string;
  description: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Payment = {
  id: number;
  code: string;
  clientId: number;
  serviceId: number;
  clientName: string;
  amountDue: number;
  amountPaid: number;
  dueDate: string | null;
  actualPaymentDate: string | null;
  paymentMethod: string;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

type StoreData = {
  clients: Client[];
  services: Service[];
  payments: Payment[];
  nextIds: { client: number; service: number; payment: number };
};

const STORAGE_KEY = "naqrah-client-system-v1";

function now() {
  return new Date().toISOString();
}

function defaultSeed(): StoreData {
  const ts = now();
  return {
    clients: [
      {
        id: 1,
        code: "C-0001",
        name: "محمد العتيبي",
        organization: "شركة التقنية المتقدمة",
        phone: "0551234567",
        email: "m.alotaibi@tech.sa",
        firstContactDate: "2024-09-15",
        status: "نشط",
        notes: "عميل مميز، تعاون مستمر",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 2,
        code: "C-0002",
        name: "نورة السالم",
        organization: "مؤسسة الريادة للأعمال",
        phone: "0509876543",
        email: "noura@riyada.sa",
        firstContactDate: "2025-01-20",
        status: "نشط",
        notes: "تستخدم نظام التحصيل الشهري",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 3,
        code: "C-0003",
        name: "خالد الدوسري",
        organization: "مكتب الدوسري للاستشارات",
        phone: "0533456789",
        email: "khalid@dossari.sa",
        firstContactDate: "2025-06-10",
        status: "محتمل",
        notes: "بانتظار الموافقة على العرض",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 4,
        code: "C-0004",
        name: "سارة القحطاني",
        organization: "شركة الإبداع الرقمي",
        phone: "0544567890",
        email: "sara@ibdaa.sa",
        firstContactDate: "2024-12-01",
        status: "متوقف",
        notes: "توقفت التعاونات مؤقتاً",
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    services: [
      {
        id: 1,
        code: "SC-0001",
        clientId: 1,
        clientName: "محمد العتيبي",
        recordType: "عقد / اشتراك",
        title: "صيانة سنوية للأنظمة",
        startDate: "2025-01-01",
        endDate: "2025-12-31",
        durationMonths: 12,
        totalValue: 60000,
        paymentMethod: "ربع سنوي",
        expectedPayments: 4,
        status: "جاري",
        description: "عقد صيانة شامل للأنظمة التقنية",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 2,
        code: "SC-0002",
        clientId: 1,
        clientName: "محمد العتيبي",
        recordType: "خدمة لمرة واحدة",
        title: "استشارة تحويل رقمي",
        startDate: "2025-03-15",
        endDate: "2025-04-15",
        durationMonths: 1,
        totalValue: 15000,
        paymentMethod: "مرة واحدة",
        expectedPayments: 1,
        status: "مكتمل",
        description: "دراسة وخطة تحول رقمي",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 3,
        code: "SC-0003",
        clientId: 2,
        clientName: "نورة السالم",
        recordType: "عقد / اشتراك",
        title: "اشتراك شهري في المنصة",
        startDate: "2025-02-01",
        endDate: null,
        durationMonths: 24,
        totalValue: 48000,
        paymentMethod: "شهري",
        expectedPayments: 24,
        status: "جاري",
        description: "اشتراك شهري في منصة إدارة الأعمال",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 4,
        code: "SC-0004",
        clientId: 3,
        clientName: "خالد الدوسري",
        recordType: "خدمة لمرة واحدة",
        title: "إعداد دراسة جدوى",
        startDate: "2025-10-01",
        endDate: "2025-11-30",
        durationMonths: 2,
        totalValue: 25000,
        paymentMethod: "حسب الإنجاز",
        expectedPayments: 2,
        status: "جاري",
        description: "دراسة جدوى لمشروع جديد",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    payments: [
      {
        id: 1,
        code: "P-0001",
        clientId: 1,
        serviceId: 1,
        clientName: "محمد العتيبي",
        amountDue: 15000,
        amountPaid: 15000,
        dueDate: "2025-03-31",
        actualPaymentDate: "2025-03-30",
        paymentMethod: "تحويل بنكي",
        status: "مدفوع كامل",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 2,
        code: "P-0002",
        clientId: 1,
        serviceId: 1,
        clientName: "محمد العتيبي",
        amountDue: 15000,
        amountPaid: 7500,
        dueDate: "2025-06-30",
        actualPaymentDate: "2025-07-05",
        paymentMethod: "تحويل بنكي",
        status: "جزئي",
        notes: "تم دفع نصف المبلغ فقط",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 3,
        code: "P-0003",
        clientId: 1,
        serviceId: 1,
        clientName: "محمد العتيبي",
        amountDue: 15000,
        amountPaid: 0,
        dueDate: "2025-09-30",
        actualPaymentDate: null,
        paymentMethod: "تحويل بنكي",
        status: "متأخر",
        notes: "متأخر عن موعد الاستحقاق",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 4,
        code: "P-0004",
        clientId: 2,
        serviceId: 3,
        clientName: "نورة السالم",
        amountDue: 2000,
        amountPaid: 2000,
        dueDate: "2025-11-01",
        actualPaymentDate: "2025-11-01",
        paymentMethod: "تحويل بنكي",
        status: "مدفوع كامل",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 5,
        code: "P-0005",
        clientId: 2,
        serviceId: 3,
        clientName: "نورة السالم",
        amountDue: 2000,
        amountPaid: 0,
        dueDate: "2026-01-01",
        actualPaymentDate: null,
        paymentMethod: "نقداً",
        status: "قادم",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 6,
        code: "P-0006",
        clientId: 3,
        serviceId: 4,
        clientName: "خالد الدوسري",
        amountDue: 12500,
        amountPaid: 12500,
        dueDate: "2025-10-15",
        actualPaymentDate: "2025-10-14",
        paymentMethod: "شيك",
        status: "مدفوع كامل",
        notes: null,
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    nextIds: { client: 5, service: 5, payment: 7 },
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
    return JSON.parse(raw) as StoreData;
  } catch {
    return defaultSeed();
  }
}

function save(data: StoreData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function pad(n: number) {
  return String(n).padStart(4, "0");
}

// ─── Clients ───────────────────────────────────────────

export function getClients(): Client[] {
  return load().clients.slice().sort((a, b) => b.id - a.id);
}

export function createClient(
  input: Omit<Client, "id" | "code" | "createdAt" | "updatedAt">
): Client {
  const data = load();
  const id = data.nextIds.client++;
  const client: Client = {
    ...input,
    id,
    code: `C-${pad(id)}`,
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
  const updated = {
    ...data.clients[idx],
    ...input,
    updatedAt: now(),
  };
  data.clients[idx] = updated;
  // sync denormalized names
  data.services.forEach((s) => {
    if (s.clientId === id) s.clientName = updated.name;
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
  data.services = data.services.filter((s) => s.clientId !== id);
  data.payments = data.payments.filter((p) => p.clientId !== id);
  save(data);
  return true;
}

// ─── Services ──────────────────────────────────────────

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
  const updated = {
    ...data.services[idx],
    ...input,
    clientName,
    updatedAt: now(),
  };
  data.services[idx] = updated;
  save(data);
  return updated;
}

export function deleteService(id: number): boolean {
  const data = load();
  data.services = data.services.filter((s) => s.id !== id);
  data.payments = data.payments.filter((p) => p.serviceId !== id);
  save(data);
  return true;
}

// ─── Payments ──────────────────────────────────────────

export function getPayments(): Payment[] {
  return load().payments.slice().sort((a, b) => b.id - a.id);
}

export function createPayment(
  input: Omit<Payment, "id" | "code" | "createdAt" | "updatedAt" | "clientName"> & {
    clientId: number;
    serviceId: number;
  }
): Payment | null {
  const data = load();
  const client = data.clients.find((c) => c.id === input.clientId);
  if (!client) return null;
  const service = data.services.find((s) => s.id === input.serviceId);
  if (!service) return null;
  const id = data.nextIds.payment++;
  const payment: Payment = {
    ...input,
    id,
    code: `P-${pad(id)}`,
    clientName: client.name,
    amountDue: input.amountDue ?? 0,
    amountPaid: input.amountPaid ?? 0,
    createdAt: now(),
    updatedAt: now(),
  };
  data.payments.push(payment);
  save(data);
  return payment;
}

export function updatePayment(
  id: number,
  input: Partial<Omit<Payment, "id" | "code" | "createdAt">> & {
    clientId?: number;
    serviceId?: number;
  }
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
  if (input.serviceId) {
    const service = data.services.find((s) => s.id === input.serviceId);
    if (!service) return null;
  }
  const updated = {
    ...data.payments[idx],
    ...input,
    clientName,
    updatedAt: now(),
  };
  data.payments[idx] = updated;
  save(data);
  return updated;
}

export function deletePayment(id: number): boolean {
  const data = load();
  data.payments = data.payments.filter((p) => p.id !== id);
  save(data);
  return true;
}

// ─── Dashboard ─────────────────────────────────────────

export function getDashboardStats() {
  const data = load();
  const totalDue = data.payments.reduce((s, p) => s + (p.amountDue || 0), 0);
  const totalPaid = data.payments.reduce((s, p) => s + (p.amountPaid || 0), 0);
  return {
    clients: data.clients.length,
    activeClients: data.clients.filter((c) => c.status === "نشط").length,
    services: data.services.length,
    ongoingServices: data.services.filter((s) => s.status === "جاري").length,
    paymentsCount: data.payments.length,
    totalDue,
    totalPaid,
    totalRemaining: totalDue - totalPaid,
    latePayments: data.payments.filter((p) => p.status === "متأخر").length,
    upcomingPayments: data.payments.filter((p) => p.status === "قادم").length,
  };
}

/** Reset store to seed data */
export function resetStore() {
  const seed = defaultSeed();
  save(seed);
  return seed;
}
