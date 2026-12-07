import "server-only";
import { parseCedis } from "./money";

/** Small helpers for reading admin form posts. */
export const str = (fd: FormData, k: string, max = 20000) => String(fd.get(k) ?? "").trim().slice(0, max);
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export const int = (fd: FormData, k: string, fallback = 0) => {
  const n = Number.parseInt(str(fd, k), 10);
  return Number.isFinite(n) ? n : fallback;
};
/** Cedis text ("25", "25.50") → pesewas, or null if invalid. */
export const cedis = (fd: FormData, k: string) => {
  const v = parseCedis(str(fd, k));
  return Number.isFinite(v) && v >= 0 ? v : null;
};
export const files = (fd: FormData, k: string) => fd.getAll(k).filter((f): f is File => f instanceof File && f.size > 0);

export function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}
