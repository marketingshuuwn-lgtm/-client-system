import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/dashboard - aggregate stats
export async function GET() {
  try {
    const clients = await prisma.client.count();
    const activeClients = await prisma.client.count({
      where: { status: "نشط" },
    });
    const services = await prisma.services.count();
    const ongoingServices = await prisma.services.count({
      where: { status: "جاري" },
    });
    const payments = await prisma.payments.findMany();
    const totalDue = payments.reduce((s, p) => s + (p.amountDue || 0), 0);
    const totalPaid = payments.reduce((s, p) => s + (p.amountPaid || 0), 0);
    const totalRemaining = totalDue - totalPaid;
    const latePayments = payments.filter((p) => p.status === "متأخر").length;
    const upcomingPayments = payments.filter((p) => p.status === "قادم").length;

    return NextResponse.json({
      clients,
      activeClients,
      services,
      ongoingServices,
      paymentsCount: payments.length,
      totalDue,
      totalPaid,
      totalRemaining,
      latePayments,
      upcomingPayments,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
