import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateCode } from "@/lib/codes";

// GET /api/clients - list all clients
export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: { id: "desc" },
      include: {
        _count: { select: { services: true, payments: true } },
      },
    });
    return NextResponse.json(clients);
  } catch (e) {
    return NextResponse.json(
      { error: String(e) },
      { status: 500 }
    );
  }
}

// POST /api/clients - create a client
export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json(
        { error: "اسم العميل مطلوب" },
        { status: 400 }
      );
    }

    const code = await generateCode("C");

    const client = await prisma.client.create({
      data: {
        code,
        name: String(body.name).trim(),
        organization: body.organization || null,
        phone: body.phone || null,
        email: body.email || null,
        firstContactDate: body.firstContactDate || null,
        status: body.status || "محتمل",
        notes: body.notes || null,
      },
    });
    return NextResponse.json(client, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: String(e) },
      { status: 500 }
    );
  }
}
