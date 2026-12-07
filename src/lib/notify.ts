import "server-only";
import { readSettings } from "./settings";
import { sendEmail, siteUrl } from "./email";
import { formatCedis } from "./money";

type OrderForEmail = {
  id: number;
  reference: string;
  accessToken: string;
  customerName: string;
  email: string;
  phone: string;
  fulfilment: string;
  region: string;
  city: string;
  address: string;
  notes: string;
  paymentMethod: string;
  paid: boolean;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: { productName: string; variantLabel: string; quantity: number; unitPrice: number }[];
};

function summary(o: OrderForEmail) {
  const lines = o.items.map((i) => `- ${i.quantity} × ${i.productName} (${i.variantLabel}) — ${formatCedis(i.unitPrice * i.quantity)}`);
  return [
    ...lines,
    "",
    `Subtotal: ${formatCedis(o.subtotal)}`,
    `${o.fulfilment === "pickup" ? "Pickup" : "Delivery"}: ${formatCedis(o.deliveryFee)}`,
    `Total: ${formatCedis(o.total)}`,
    `Payment: ${o.paymentMethod === "paystack" ? (o.paid ? "Paid online (Paystack)" : "Paystack — awaiting payment") : "Pay on delivery"}`,
  ].join("\n");
}

export async function notifyNewOrder(o: OrderForEmail) {
  const s = await readSettings();
  const where = o.fulfilment === "pickup" ? "Pickup in Bole" : `${o.address}, ${o.city}, ${o.region}`;
  await sendEmail(
    s.notifyEmails,
    `New order ${o.reference} — ${formatCedis(o.total)}`,
    `${o.customerName} (${o.phone}, ${o.email})\n${where}\n${o.notes ? `Notes: ${o.notes}\n` : ""}\n${summary(o)}\n\nOpen in admin: ${siteUrl(`/admin/orders/${o.id}`)}`,
    o.email,
  );
  await sendEmail(
    o.email,
    `Your HaRa Foods order ${o.reference}`,
    `Hello ${o.customerName},\n\nThank you for your order! We'll call or WhatsApp you on ${o.phone} to arrange ${o.fulfilment === "pickup" ? "pickup" : "delivery"}.\n\n${summary(o)}\n\nView your order: ${siteUrl(`/order/${o.reference}?t=${o.accessToken}`)}\n\nHaRa Foods Ltd — Naturally Solar Dried Goodness\nBole, Savannah Region, Ghana`,
    s.email,
  );
}
