import { prisma } from "./prisma";

/**
 * Generate next sequential code like C-0001, SC-0001, P-0001
 */
export async function generateCode(
  prefix: "C" | "SC" | "P"
): Promise<string> {
  let lastCode: string | null = null;

  if (prefix === "C") {
    const last = await prisma.client.findFirst({
      orderBy: { id: "desc" },
      select: { code: true },
    });
    lastCode = last?.code ?? null;
  } else if (prefix === "SC") {
    const last = await prisma.services.findFirst({
      orderBy: { id: "desc" },
      select: { code: true },
    });
    lastCode = last?.code ?? null;
  } else {
    const last = await prisma.payments.findFirst({
      orderBy: { id: "desc" },
      select: { code: true },
    });
    lastCode = last?.code ?? null;
  }

  let nextNum = 1;
  if (lastCode) {
    const parts = lastCode.split("-");
    const num = parseInt(parts[1] || "0", 10);
    if (!isNaN(num)) nextNum = num + 1;
  }

  return `${prefix}-${String(nextNum).padStart(4, "0")}`;
}
