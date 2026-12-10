import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateCode } from "@/lib/codes";

// GET /api/payments
export async function GET() {
  try {
    const payments = await prisma.payments.findMany({
      orderBy: { id: "desc" },
      include: {
        client: { select: { id: true, name: true, code: true } },
        service: { select: { id: true, title: true, code: true } },
      },
    });
    return NextResponse.json(payments);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// POST /api/payments
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const client = await prisma.client.findUnique({
      where: { id: Number(body.clientId) },
    });
    if (!client) {
      return NextResponse.json(
        { error: "العميل غير موجود" },
        { status: 400 }
      );
    }

    const service = await prisma.services.findUnique({
      where: { id: Number(body.serviceId) },
    });
    if (!service) {
      return NextResponse.json(
        { error: "الخدمة/العقد غير موجود" },
        { status: 400 }
      );
    }

    const code = await generateCode("P");

    const payment = await prisma.payments.create({
      data: {
        code,
        clientId: Number(body.clientId),
        serviceId: Number(body.serviceId),
        clientName: client.name,
        amountDue: body.amountDue != null ? Number(body.amountDue) : 0,
        amountPaid: body.amountPaid != null ? Number(body.amountPaid) : 0,
        dueDate: body.dueDate || null,
        actualPaymentDate: body.actualPaymentDate || null,
        paymentMethod: body.paymentMethod || "تحويل بنكي",
        status: body.status || "قادم",
        notes: body.notes || null,
      },
    });
    return NextResponse.json(payment, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
