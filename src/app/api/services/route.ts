import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/services
export async function GET() {
  try {
    const services = await prisma.services.findMany({
      orderBy: { id: "desc" },
      include: {
        client: { select: { id: true, name: true } },
        _count: { select: { payments: true } },
      },
    });
    return NextResponse.json(services);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// POST /api/services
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
    const service = await prisma.services.create({
      data: {
        clientId: Number(body.clientId),
        clientName: client.name,
        recordType: body.recordType || "خدمة لمرة واحدة",
        title: body.title,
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
    return NextResponse.json(service, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
