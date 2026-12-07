/** Money helpers. Amounts are integer pesewas (GH₵1 = 100). */

export function formatCedis(pesewas: number): string {
  return "GH₵" + (pesewas / 100).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** "25" | "25.5" | "GH₵ 25.50" → 2550. Returns NaN for invalid input. */
export function parseCedis(input: string): number {
  const cleaned = input.replace(/[^\d.]/g, "");
  if (!cleaned) return NaN;
  const value = Number(cleaned);
  return Number.isFinite(value) ? Math.round(value * 100) : NaN;
}

export function cedisInputValue(pesewas: number): string {
  return (pesewas / 100).toFixed(2);
}
