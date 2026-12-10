/**
 * Code generation is handled inside src/lib/store.ts (localStorage mode).
 * Stub kept for compatibility.
 */
export async function generateCode(
  prefix: "C" | "SC" | "P"
): Promise<string> {
  const n = Date.now() % 10000;
  return `${prefix}-${String(n).padStart(4, "0")}`;
}
