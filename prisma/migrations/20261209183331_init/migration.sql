-- CreateTable
CREATE TABLE "Client" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "organization" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "firstContactDate" TEXT,
    "status" TEXT NOT NULL DEFAULT 'محتمل',
    "notes" TEXT,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Services" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clientName" TEXT NOT NULL,
    "recordType" TEXT NOT NULL DEFAULT 'خدمة لمرة واحدة',
    "title" TEXT NOT NULL,
    "startDate" TEXT,
    "endDate" TEXT,
    "durationMonths" INTEGER,
    "totalValue" REAL,
    "paymentMethod" TEXT NOT NULL DEFAULT 'مرة واحدة',
    "expectedPayments" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'جاري',
    "description" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clientId" INTEGER NOT NULL,
    CONSTRAINT "Services_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Payments" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clientName" TEXT NOT NULL,
    "amountDue" REAL,
    "amountPaid" REAL,
    "dueDate" TEXT,
    "actualPaymentDate" TEXT,
    "paymentMethod" TEXT NOT NULL DEFAULT 'تحويل بنكي',
    "status" TEXT NOT NULL DEFAULT 'قادم',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clientId" INTEGER NOT NULL,
    "serviceId" INTEGER NOT NULL,
    CONSTRAINT "Payments_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Payments_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Services" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
