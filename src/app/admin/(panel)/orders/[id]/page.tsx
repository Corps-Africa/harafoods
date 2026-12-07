import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatCedis } from "@/lib/money";
import { STATUS_LABELS } from "@/lib/orders";
import { whatsappUrl } from "@/lib/settings";
import { AdminHeader, Panel, StatusBadge, formatDate, table } from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/AdminForm";
import { Checkbox, Select, TextArea } from "@/components/admin/fields";
import { updateOrder } from "@/app/admin/_actions/orders";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Order" };

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const order = Number.isInteger(id) ? await db.query.orders.findFirst({ where: eq(schema.orders.id, id), with: { items: true } }) : undefined;
  if (!order) notFound();
  const wa = whatsappUrl(order.phone.replace(/^\+/, ""), `Hello ${order.customerName.split(" ")[0]}, this is HaRa Foods about your order ${order.reference}.`);

  return (
    <>
      <AdminHeader title={`Order ${order.reference}`} back={{ href: "/admin/orders", label: "Orders" }} actions={<StatusBadge status={order.status} />}>
        Placed {formatDate(order.createdAt)} · {order.paymentMethod === "cod" ? "Pay on delivery" : "Paystack"} · {order.paid ? `Paid ${formatDate(order.paidAt)}` : "Not paid yet"}
      </AdminHeader>
      <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div>
          <Panel title="Items">
            <div className="overflow-x-auto">
              <table className={table}>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th className="text-right">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((i) => (
                    <tr key={i.id}>
                      <td>
                        {i.productName} <span className="text-ink-soft">({i.variantLabel})</span>
                      </td>
                      <td>{i.quantity}</td>
                      <td className="text-right whitespace-nowrap">{formatCedis(i.unitPrice * i.quantity)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={2}>Subtotal</td>
                    <td className="text-right">{formatCedis(order.subtotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan={2}>{order.fulfilment === "pickup" ? "Pickup" : `Delivery (${order.zoneName})`}</td>
                    <td className="text-right">{formatCedis(order.deliveryFee)}</td>
                  </tr>
                  <tr className="font-bold">
                    <td colSpan={2}>Total</td>
                    <td className="text-right">{formatCedis(order.total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel title="Update order">
            <AdminForm action={updateOrder.bind(null, order.id)}>
              <Select
                label="Status"
                name="status"
                defaultValue={order.status}
                options={(Object.keys(STATUS_LABELS) as OrderStatus[]).map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
                hint="Cancelling an order returns its items to stock."
                className="max-w-xs"
              />
              <Checkbox name="paid" label="Payment received" defaultChecked={order.paid} hint="Tick when a pay-on-delivery order has been paid." />
              <TextArea label="Private notes" name="adminNotes" defaultValue={order.adminNotes} rows={3} hint="Only visible to admins." />
            </AdminForm>
          </Panel>
        </div>
        <Panel title="Customer">
          <dl className="grid gap-3 text-[0.97rem]">
            <Row k="Name" v={order.customerName} />
            <Row k="Phone" v={<a href={`tel:${order.phone}`} className="text-leaf underline">{order.phone}</a>} />
            <Row k="Email" v={<a href={`mailto:${order.email}`} className="text-leaf underline">{order.email}</a>} />
            <Row k={order.fulfilment === "pickup" ? "Collection" : "Deliver to"} v={order.fulfilment === "pickup" ? "Pickup in Bole" : [order.address, order.city, order.region].filter(Boolean).join(", ")} />
            {order.notes && <Row k="Customer notes" v={order.notes} />}
          </dl>
          <a href={wa} target="_blank" rel="noopener" className="btn-whatsapp btn-sm mt-5">
            WhatsApp the customer
          </a>
        </Panel>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-bold text-ink-soft">{k}</dt>
      <dd className="whitespace-pre-line">{v}</dd>
    </div>
  );
}
