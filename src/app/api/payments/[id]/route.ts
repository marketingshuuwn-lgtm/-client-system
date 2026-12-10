import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const payment = await prisma.payments.update({
      where: { id: Number(id) },
      data: {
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
    return NextResponse.json(payment);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.payments.delete({ where: { id: Number(id) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
