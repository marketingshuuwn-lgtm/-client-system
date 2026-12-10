import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/dashboard - aggregate stats
export async function GET() {
  try {
    const [
      clients,
      activeClients,
      services,
      ongoingServices,
      paymentsAgg,
      latePayments,
      upcomingPayments,
    ] = await Promise.all([
      prisma.client.count(),
      prisma.client.count({ where: { status: "نشط" } }),
      prisma.services.count(),
      prisma.services.count({ where: { status: "جاري" } }),
      prisma.payments.aggregate({
        _sum: {
          amountDue: true,
          amountPaid: true,
        },
        _count: true,
      }),
      prisma.payments.count({ where: { status: "متأخر" } }),
      prisma.payments.count({ where: { status: "قادم" } }),
    ]);

    const totalDue = paymentsAgg._sum.amountDue || 0;
    const totalPaid = paymentsAgg._sum.amountPaid || 0;

    return NextResponse.json({
      clients,
      activeClients,
      services,
      ongoingServices,
      paymentsCount: paymentsAgg._count,
      totalDue,
      totalPaid,
      totalRemaining: totalDue - totalPaid,
      latePayments,
      upcomingPayments,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
