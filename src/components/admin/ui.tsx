import Link from "next/link";
import type { ReactNode } from "react";
import { STATUS_LABELS } from "@/lib/orders";
import type { OrderStatus } from "@/db/schema";

export function AdminHeader({ title, back, actions, children }: { title: ReactNode; back?: { href: string; label: string }; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 sm:mb-8">
      {back && (
        <Link href={back.href} className="mb-2 inline-block text-sm text-ink-soft hover:text-leaf">
          ← {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-2 max-w-3xl text-ink-soft">{children}</div>}
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card mb-6 p-5 sm:p-7 ${className}`}>
      {title && <h2 className="mb-4 font-display text-xl font-bold">{title}</h2>}
      {children}
    </section>
  );
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending_payment: "bg-[#FDECE4] text-[#8A2E05]",
  processing: "bg-sun-200 text-[#6B4A00]",
  out_for_delivery: "bg-[#DCE8F7] text-sky",
  completed: "bg-[#DDEFD9] text-leaf",
  cancelled: "bg-[#ECECEC] text-[#555]",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${STATUS_STYLES[status]}`}>{STATUS_LABELS[status]}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border-2 border-dashed border-line p-8 text-center text-ink-soft">{children}</p>;
}

export const table = "w-full border-collapse text-left text-[0.95rem] [&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-3 [&_th]:border-b-2 [&_th]:border-line [&_th]:px-3 [&_th]:py-2 [&_th]:text-sm [&_th]:font-bold [&_th]:text-ink-soft";

export function formatDate(d: Date | null | undefined, withTime = true) {
  if (!d) return "—";
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}), timeZone: "Africa/Accra" });
}
