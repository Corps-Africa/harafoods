import Link from "next/link";
import { desc, eq, ilike, or, sql, and, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import type { OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatCedis } from "@/lib/money";
import { STATUS_LABELS } from "@/lib/orders";
import { AdminHeader, Empty, Panel, StatusBadge, formatDate, table } from "@/components/admin/ui";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Orders" };

const FILTERS: { key: string; label: string }[] = [
  { key: "open", label: "To handle" },
  { key: "all", label: "All" },
  ...(Object.keys(STATUS_LABELS) as OrderStatus[]).map((s) => ({ key: s, label: STATUS_LABELS[s] })),
];

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "all";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const where: (SQL | undefined)[] = [];
  if (status === "open") where.push(sql`(${schema.orders.status} in ('processing','out_for_delivery') or (${schema.orders.status} = 'pending_payment' and ${schema.orders.paymentMethod} = 'cod'))`);
  else if (status in STATUS_LABELS) where.push(eq(schema.orders.status, status as OrderStatus));
  if (q) where.push(or(ilike(schema.orders.reference, `%${q}%`), ilike(schema.orders.customerName, `%${q}%`), ilike(schema.orders.phone, `%${q}%`), ilike(schema.orders.email, `%${q}%`)));

  const orders = await db.query.orders.findMany({ where: and(...where), orderBy: [desc(schema.orders.createdAt)], limit: 200, with: { items: true } });

  return (
    <>
      <AdminHeader title="Orders">Online (Paystack) orders appear once the customer reaches the payment page; “Awaiting payment” ones were not paid yet.</AdminHeader>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={`/admin/orders?status=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={`rounded-full border px-3 py-1 text-sm ${status === f.key ? "border-forest bg-forest text-white" : "border-line bg-white hover:border-forest"}`}
          >
            {f.label}
          </Link>
        ))}
        <form className="ml-auto flex gap-2" action="/admin/orders">
          <input type="hidden" name="status" value={status} />
          <input name="q" defaultValue={q} placeholder="Search name, phone, HR-…" className="input min-h-10 w-56 py-1.5" aria-label="Search orders" />
          <button className="btn-dark btn-sm">Search</button>
        </form>
      </div>
      <Panel>
        {orders.length ? (
          <div className="overflow-x-auto">
            <table className={table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Delivery</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`} className="font-bold text-leaf hover:underline">
                        {o.reference}
                      </Link>
                      <div className="text-xs whitespace-nowrap text-ink-soft">{formatDate(o.createdAt)}</div>
                    </td>
                    <td>
                      {o.customerName}
                      <div className="text-xs text-ink-soft">{o.phone}</div>
                    </td>
                    <td className="text-sm">{o.items.reduce((n, i) => n + i.quantity, 0)} item(s)</td>
                    <td className="text-sm">{o.fulfilment === "pickup" ? "Pickup" : `${o.city}, ${o.region}`}</td>
                    <td className="whitespace-nowrap">
                      {formatCedis(o.total)}
                      <div className="text-xs text-ink-soft">{o.paymentMethod === "cod" ? "On delivery" : "Paystack"}{o.paid ? " · paid" : ""}</div>
                    </td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No orders match.</Empty>
        )}
      </Panel>
    </>
  );
}
