import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json([]);
}

export async function POST() {
  return NextResponse.json(
    { error: "استخدم التخزين المحلي في المتصفح (localStorage)" },
    { status: 501 }
  );
}
