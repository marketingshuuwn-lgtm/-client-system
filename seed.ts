// Seed script — populates the SQLite DB with realistic Arabic demo data.
import { PrismaClient } from "./src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "node:path";

const fileUrl = (process.env.DATABASE_URL || "file:./dev.db").replace(/^file:/, "");
const dbPath = path.isAbsolute(fileUrl) ? fileUrl : path.resolve(process.cwd(), fileUrl);
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Wipe (idempotent reseed)
  await prisma.payments.deleteMany();
  await prisma.services.deleteMany();
  await prisma.client.deleteMany();

  // Clients
  const c1 = await prisma.client.create({
    data: {
      code: "C-0001",
      name: "محمد العتيبي",
      organization: "شركة التقنية المتقدمة",
      phone: "0551234567",
      email: "m.alotaibi@tech.sa",
      firstContactDate: "2024-09-15",
      status: "نشط",
      notes: "عميل مميز، تعاون مستمر",
    },
  });
  const c2 = await prisma.client.create({
    data: {
      code: "C-0002",
      name: "نورة السالم",
      organization: "مؤسسة الريادة للأعمال",
      phone: "0509876543",
      email: "noura@riyada.sa",
      firstContactDate: "2025-01-20",
      status: "نشط",
      notes: "تستخدم نظام التحصيل الشهري",
    },
  });
  const c3 = await prisma.client.create({
    data: {
      code: "C-0003",
      name: "خالد الدوسري",
      organization: "مكتب الدوسري للاستشارات",
      phone: "0533456789",
      email: "khalid@dossari.sa",
      firstContactDate: "2025-06-10",
      status: "محتمل",
      notes: "بانتظار الموافقة على العرض",
    },
  });
  const c4 = await prisma.client.create({
    data: {
      code: "C-0004",
      name: "سارة القحطاني",
      organization: "شركة الإبداع الرقمي",
      phone: "0544567890",
      email: "sara@ibdaa.sa",
      firstContactDate: "2024-12-01",
      status: "متوقف",
      notes: "توقفت التعاونات مؤقتاً",
    },
  });

  // Services
  const s1 = await prisma.services.create({
    data: {
      code: "SC-0001",
      clientId: c1.id,
      clientName: c1.name,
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
    },
  });

  const s2 = await prisma.services.create({
    data: {
      code: "SC-0002",
      clientId: c1.id,
      clientName: c1.name,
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
    },
  });

  const s3 = await prisma.services.create({
    data: {
      code: "SC-0003",
      clientId: c2.id,
      clientName: c2.name,
      recordType: "عقد / اشتراك",
      title: "اشتراك شهري في المنصة",
      startDate: "2025-02-01",
      durationMonths: 24,
      totalValue: 48000,
      paymentMethod: "شهري",
      expectedPayments: 24,
      status: "جاري",
      description: "اشتراك شهري في منصة إدارة الأعمال",
    },
  });

  const s4 = await prisma.services.create({
    data: {
      code: "SC-0004",
      clientId: c3.id,
      clientName: c3.name,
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
    },
  });

  // Payments
  await prisma.payments.create({
    data: {
      code: "P-0001",
      clientId: c1.id,
      serviceId: s1.id,
      clientName: c1.name,
      amountDue: 15000,
      amountPaid: 15000,
      dueDate: "2025-03-31",
      actualPaymentDate: "2025-03-30",
      paymentMethod: "تحويل بنكي",
      status: "مدفوع كامل",
    },
  });
  await prisma.payments.create({
    data: {
      code: "P-0002",
      clientId: c1.id,
      serviceId: s1.id,
      clientName: c1.name,
      amountDue: 15000,
      amountPaid: 7500,
      dueDate: "2025-06-30",
      actualPaymentDate: "2025-07-05",
      paymentMethod: "تحويل بنكي",
      status: "جزئي",
      notes: "تم دفع نصف المبلغ فقط",
    },
  });
  await prisma.payments.create({
    data: {
      code: "P-0003",
      clientId: c1.id,
      serviceId: s1.id,
      clientName: c1.name,
      amountDue: 15000,
      amountPaid: 0,
      dueDate: "2025-09-30",
      paymentMethod: "تحويل بنكي",
      status: "متأخر",
      notes: "متأخر عن موعد الاستحقاق",
    },
  });
  await prisma.payments.create({
    data: {
      code: "P-0004",
      clientId: c2.id,
      serviceId: s3.id,
      clientName: c2.name,
      amountDue: 2000,
      amountPaid: 2000,
      dueDate: "2025-11-01",
      actualPaymentDate: "2025-11-01",
      paymentMethod: "تحويل بنكي",
      status: "مدفوع كامل",
    },
  });
  await prisma.payments.create({
    data: {
      code: "P-0005",
      clientId: c2.id,
      serviceId: s3.id,
      clientName: c2.name,
      amountDue: 2000,
      amountPaid: 0,
      dueDate: "2026-01-01",
      paymentMethod: "نقداً",
      status: "قادم",
    },
  });
  await prisma.payments.create({
    data: {
      code: "P-0006",
      clientId: c3.id,
      serviceId: s4.id,
      clientName: c3.name,
      amountDue: 12500,
      amountPaid: 12500,
      dueDate: "2025-10-15",
      actualPaymentDate: "2025-10-14",
      paymentMethod: "شيك",
      status: "مدفوع كامل",
    },
  });

  console.log("Seeded:", { clients: 4, services: 4, payments: 6 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
