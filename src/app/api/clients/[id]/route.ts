import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json(
        { error: "اسم العميل مطلوب" },
        { status: 400 }
      );
    }

    const client = await prisma.client.update({
      where: { id: Number(id) },
      data: {
        name: String(body.name).trim(),
        organization: body.organization || null,
        phone: body.phone || null,
        email: body.email || null,
        firstContactDate: body.firstContactDate || null,
        status: body.status || "محتمل",
        notes: body.notes || null,
      },
    });

    // Keep denormalized clientName in related records in sync
    await Promise.all([
      prisma.services.updateMany({
        where: { clientId: client.id },
        data: { clientName: client.name },
      }),
      prisma.payments.updateMany({
        where: { clientId: client.id },
        data: { clientName: client.name },
      }),
    ]);

    return NextResponse.json(client);
  } catch (e) {
    return NextResponse.json(
      { error: String(e) },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.client.delete({ where: { id: Number(id) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: String(e) },
      { status: 500 }
    );
  }
}
