import { NextResponse } from "next/server";

/** API disabled in localStorage mode — UI reads from browser store. */
export async function GET() {
  return NextResponse.json({
    clients: 0,
    activeClients: 0,
    services: 0,
    ongoingServices: 0,
    paymentsCount: 0,
    totalDue: 0,
    totalPaid: 0,
    totalRemaining: 0,
    latePayments: 0,
    upcomingPayments: 0,
    mode: "localStorage",
  });
}
