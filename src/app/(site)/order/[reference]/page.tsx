import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatCedis } from "@/lib/money";
import { STATUS_LABELS } from "@/lib/orders";
import { getSettings, whatsappUrl } from "@/lib/settings";
import { ClearCart } from "@/components/cart/ClearCart";
import { CheckIcon } from "@/components/site/icons";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default function OrderPage(props: PageProps<"/order/[reference]">) {
  return (
    <Suspense fallback={<div className="container-x min-h-[60vh] py-16" />}>
      <OrderContent {...props} />
    </Suspense>
  );
}

async function OrderContent({ params, searchParams }: PageProps<"/order/[reference]">) {
  const { reference } = await params;
  const { t } = await searchParams;
  if (typeof t !== "string" || !t) notFound();

  const order = await db.query.orders.findFirst({
    where: and(eq(schema.orders.reference, reference), eq(schema.orders.accessToken, t)),
    with: { items: true },
  });
  if (!order) notFound();
  const settings = await getSettings();

  const confirmed = order.paymentMethod === "cod" || order.paid;
  const wa = whatsappUrl(settings.whatsapp, `Hello HaRa Foods, I'm following up on my order ${order.reference}.`);

  return (
    <section className="container-x max-w-3xl py-12 sm:py-16">
      {confirmed && <ClearCart />}
      <div className="card p-6 text-center sm:p-10">
        {confirmed ? (
          <>
            <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-leaf text-white">
              <CheckIcon width={28} height={28} />
            </span>
            <h1 className="mb-2 text-3xl sm:text-4xl">Thank you, {order.customerName.split(" ")[0]}!</h1>
            <p className="lead">
              Your order <strong className="text-forest">{order.reference}</strong> has been received.
              {order.paid ? " Payment confirmed." : ""} We&rsquo;ll call or WhatsApp you on <strong>{order.phone}</strong> to arrange{" "}
              {order.fulfilment === "pickup" ? "pickup" : "delivery"}.
            </p>
          </>
        ) : (
          <>
            <h1 className="mb-2 text-3xl sm:text-4xl">Payment not completed</h1>
            <p className="lead mb-6">
              We haven&rsquo;t received payment for order <strong>{order.reference}</strong> yet. If money left your account, it will be confirmed automatically within a few minutes.
            </p>
            <Link href="/checkout" className="btn-primary">
              Try again
            </Link>
          </>
        )}
      </div>

      <div className="card mt-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl">Order {order.reference}</h2>
          <span className="rounded-full bg-sand px-3 py-1 text-sm font-bold text-forest">{STATUS_LABELS[order.status]}</span>
        </div>
        <ul className="mb-4 grid gap-2 border-b border-line pb-4">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3">
              <span>
                {i.quantity} × {i.productName} <span className="text-ink-soft">({i.variantLabel})</span>
              </span>
              <span className="font-semibold">{formatCedis(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="grid gap-1.5">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatCedis(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{order.fulfilment === "pickup" ? "Pickup" : `Delivery (${order.zoneName})`}</dt>
            <dd>{order.deliveryFee ? formatCedis(order.deliveryFee) : "Free"}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-lg font-bold">
            <dt>Total</dt>
            <dd>{formatCedis(order.total)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-ink-soft">
          {order.paymentMethod === "paystack" ? (order.paid ? "Paid online via Paystack." : "Online payment pending.") : "Pay on delivery or at pickup."}
          {order.fulfilment === "delivery" && ` Delivering to ${order.address}, ${order.city}, ${order.region}.`}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn-ghost">
          Continue shopping
        </Link>
        {wa && (
          <a href={wa} target="_blank" rel="noopener" className="btn-whatsapp">
            Questions? WhatsApp us
          </a>
        )}
      </div>
    </section>
  );
}
