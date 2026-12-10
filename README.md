# نظام إدارة العملاء

نظام ويب متكامل لإدارة العملاء والخدمات والعقود والتحصيل — واجهة عربية عصرية (RTL) مع قاعدة بيانات SQLite.

تم بناؤه أصلاً كـ Google Apps Script ينشئ ثلاث أوراق في Google Sheets (العملاء، الخدمات والعقود، التحصيل)، ثم حُوِّل إلى تطبيق ويب Next.js كامل.

## الميزات

- **لوحة معلومات**: إحصائيات شاملة (عدد العملاء، الخدمات الجارية، المستحقات، المتبقي للتحصيل، المتأخرات)
- **العملاء**: CRUD كامل مع حقول (الاسم، الجهة، الجوال، البريد، تاريخ أول تواصل، الحالة: نشط/متوقف/محتمل، ملاحظات) + بحث + فلترة بالحالة
- **الخدمات والعقود**: CRUD كامل مع الحقول (نوع السجل، العنوان، المدّة، القيمة، طريقة الدفع، عدد الدفعات، الحالة، الوصف) + بحث + فلترة بالنوع والحالة + ربط بجدول العملاء
- **التحصيل**: CRUD كامل مع حساب المتبقي تلقائياً (مستحق - مدفوع) + قوائم منسدلة لطريقة الدفع والحالة + بحث + فلترة بالحالة + بطاقات ملخصة (المستحقات/المحصّل/المتبقي) + ربط متسلسل (اختيار العميل يفلتر الخدمات تلقائياً)

## التقنيات

| التقنية | الاستخدام |
| --- | --- |
| Next.js 16 (App Router, Turbopack) | إطار العمل |
| React 19 + TypeScript | الواجهة |
| Tailwind CSS 4 | التصميم |
| Prisma 7 + `@prisma/adapter-better-sqlite3` | ORM وقاعدة البيانات |
| SQLite | تخزين البيانات |
| خط Cairo (Google Fonts) | الخط العربي |

## التشغيل محلياً

### المتطلبات

- Node.js 20+
- npm 10+

### الخطوات

```bash
# 1. تثبيت الحزم
npm install

# 2. السماح بإعادة بناء better-sqlite3 (native binding)
npm install-scripts approve better-sqlite3
npm rebuild better-sqlite3

# 3. توليد عميل Prisma
npx prisma7 generate

# 4. تطبيق ترحيلات قاعدة البيانات
npx prisma7 migrate dev --name init

# 5. (اختياري) زرع بيانات تجريبية
npx tsx seed.ts

# 6. تشغيل خادم التطوير
npm run dev
```

افتح المتصفح على `http://localhost:3000`.

## البناء للإنتاج

```bash
npm run build
npm start
```

## بنية المشروع

```
client-system/
├── prisma/
│   ├── schema.prisma          # مخطط قاعدة البيانات (Client, Services, Payments)
│   └── migrations/            # ترحيلات Prisma
├── src/
│   ├── app/
│   │   ├── api/               # نقاط API RESTful
│   │   │   ├── clients/       # GET, POST, PUT, DELETE
│   │   │   ├── services/      # GET, POST, PUT, DELETE
│   │   │   ├── payments/      # GET, POST, PUT, DELETE
│   │   │   └── dashboard/     # إحصائيات لوحة المعلومات
│   │   ├── clients/page.tsx   # صفحة العملاء
│   │   ├── services/page.tsx  # صفحة الخدمات والعقود
│   │   ├── payments/page.tsx  # صفحة التحصيل
│   │   ├── page.tsx           # لوحة المعلومات
│   │   ├── layout.tsx         # التخطيط الجذري (RTL + خط Cairo)
│   │   └── globals.css        # الأنماط العامة
│   ├── components/
│   │   ├── Sidebar.tsx        # الشريط الجانبي للتنقل
│   │   ├── Modal.tsx          # النافذة المنبثقة
│   │   ├── PageHeader.tsx     # رأس الصفحة
│   │   └── ui.tsx             # مكونات واجهة مشتركة (TextField, SelectField, Button, Badge)
│   └── lib/
│       └── prisma.ts          # عميل Prisma مع adapter
├── seed.ts                    # سكربت زرع البيانات التجريبية
├── prisma7.config.ts          # إعدادات Prisma
├── next.config.ts             # إعدادات Next.js
└── package.json
```

## مخطط قاعدة البيانات

```
Client (العملاء)
├── id, name, organization, phone, email
├── firstContactDate, status, notes, updatedAt
└── relations: services[], payments[]

Services (الخدمات والعقود)
├── id, clientId (FK), clientName
├── recordType, title, startDate, endDate, durationMonths
├── totalValue, paymentMethod, expectedPayments
├── status, description, notes, createdAt
└── relations: client, payments[]

Payments (التحصيل)
├── id, clientId (FK), serviceId (FK), clientName
├── amountDue, amountPaid, (remaining = amountDue - amountPaid)
├── dueDate, actualPaymentDate, paymentMethod
├── status, notes, createdAt
└── relations: client, service
```

## القوائم المنسدلة (مطابقة للسكربت الأصلي)

| الحقل | الخيارات |
| --- | --- |
| حالة العميل | نشط، متوقف، محتمل |
| نوع السجل | خدمة لمرة واحدة، عقد / اشتراك |
| طريقة الدفع (خدمة) | مرة واحدة، شهري، ربع سنوي، حسب الإنجاز |
| حالة الخدمة | جاري، مكتمل، منتهي، ملغي، متوقف |
| طريقة الدفع (تحصيل) | تحويل بنكي، نقداً، شيك، أخرى |
| حالة التحصيل | مدفوع كامل، جزئي، متأخر، قادم |

## الترخيص

مفتوح المصدر — يمكنك استخدامه وتعديله بحرية.
