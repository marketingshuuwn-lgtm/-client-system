import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json(
        { error: "عنوان الخدمة أو العقد مطلوب" },
        { status: 400 }
      );
    }

    const client = await prisma.client.findUnique({
      where: { id: Number(body.clientId) },
    });
    if (!client) {
      return NextResponse.json(
        { error: "العميل غير موجود" },
        { status: 400 }
      );
    }

    const service = await prisma.services.update({
      where: { id: Number(id) },
      data: {
        clientId: Number(body.clientId),
        clientName: client.name,
        recordType: body.recordType || "خدمة لمرة واحدة",
        title: String(body.title).trim(),
        startDate: body.startDate || null,
        endDate: body.endDate || null,
        durationMonths: body.durationMonths ? Number(body.durationMonths) : null,
        totalValue: body.totalValue ? Number(body.totalValue) : null,
        paymentMethod: body.paymentMethod || "مرة واحدة",
        expectedPayments: body.expectedPayments
          ? Number(body.expectedPayments)
          : null,
        status: body.status || "جاري",
        description: body.description || null,
        notes: body.notes || null,
      },
    });
    return NextResponse.json(service);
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
    await prisma.services.delete({ where: { id: Number(id) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
