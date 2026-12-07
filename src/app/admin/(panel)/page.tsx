import Link from "next/link";
import { count, desc, eq, sql, and, gte, isNotNull, lte } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatCedis } from "@/lib/money";
import { AdminHeader, Empty, Panel, StatusBadge, formatDate, table } from "@/components/admin/ui";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export default async function Dashboard() {
  const me = await requireAdmin();
  const [[open], [sales], [unread], [products], lowStock, recent] = await Promise.all([
    db.select({ n: count() }).from(schema.orders).where(sql`${schema.orders.status} in ('processing','out_for_delivery') or (${schema.orders.status} = 'pending_payment' and ${schema.orders.paymentMethod} = 'cod')`),
    db
      .select({ total: sql<number>`coalesce(sum(${schema.orders.total}),0)::int`, n: count() })
      .from(schema.orders)
      .where(and(gte(schema.orders.createdAt, sql`now() - interval '30 days'`), sql`${schema.orders.status} <> 'cancelled'`, sql`(${schema.orders.paid} or ${schema.orders.paymentMethod} = 'cod')`)),
    db.select({ n: count() }).from(schema.enquiries).where(eq(schema.enquiries.read, false)),
    db.select({ n: count() }).from(schema.products).where(eq(schema.products.active, true)),
    db
      .select({ id: schema.products.id, name: schema.products.name, label: schema.productVariants.label, stock: schema.productVariants.stock })
      .from(schema.productVariants)
      .innerJoin(schema.products, eq(schema.products.id, schema.productVariants.productId))
      .where(and(isNotNull(schema.productVariants.stock), lte(schema.productVariants.stock, 5), eq(schema.products.active, true)))
      .limit(10),
    db.query.orders.findMany({ orderBy: [desc(schema.orders.createdAt)], limit: 8 }),
  ]);

  const stats = [
    { label: "Orders to handle", value: open.n, href: "/admin/orders?status=open" },
    { label: "Sales, last 30 days", value: formatCedis(sales.total), sub: `${sales.n} orders`, href: "/admin/orders" },
    { label: "Unread enquiries", value: unread.n, href: "/admin/enquiries" },
    { label: "Products on sale", value: products.n, href: "/admin/products" },
  ];

  return (
    <>
      <AdminHeader title={`Welcome${me.name ? `, ${me.name.split(" ")[0]}` : ""}`} actions={<Link href="/admin/products/new" className="btn-primary btn-sm">+ Add product</Link>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card block p-5 transition hover:-translate-y-0.5">
            <p className="text-sm font-semibold text-ink-soft">{s.label}</p>
            <p className="font-display text-3xl font-extrabold text-forest">{s.value}</p>
            {s.sub && <p className="text-sm text-ink-soft">{s.sub}</p>}
          </Link>
        ))}
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Latest orders">
          {recent.length ? (
            <div className="overflow-x-auto">
              <table className={table}>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link href={`/admin/orders/${o.id}`} className="font-bold text-leaf hover:underline">
                          {o.reference}
                        </Link>
                        <div className="text-xs text-ink-soft">{formatDate(o.createdAt)}</div>
                      </td>
                      <td>{o.customerName}</td>
                      <td className="whitespace-nowrap">{formatCedis(o.total)}</td>
                      <td>
                        <StatusBadge status={o.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>No orders yet. They’ll appear here as soon as customers check out.</Empty>
          )}
        </Panel>
        <Panel title="Low stock (5 or fewer)">
          {lowStock.length ? (
            <ul className="grid gap-2">
              {lowStock.map((v, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <Link href={`/admin/products/${v.id}`} className="hover:text-leaf hover:underline">
                    {v.name} <span className="text-ink-soft">({v.label})</span>
                  </Link>
                  <strong className={v.stock === 0 ? "text-harvest-600" : ""}>{v.stock === 0 ? "Sold out" : v.stock}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ink-soft">Everything is well stocked.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
