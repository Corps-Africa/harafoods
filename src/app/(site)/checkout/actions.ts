"use server";

import { inArray } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { readSettings } from "@/lib/settings";
import { GHANA_REGIONS } from "@/lib/ghana";
import { deductStockOnce, newAccessToken, newOrderReference } from "@/lib/orders";
import { initializePayment, paystackEnabled } from "@/lib/paystack";
import { notifyNewOrder } from "@/lib/notify";
import { siteUrl } from "@/lib/email";
import { revalidateTag } from "next/cache";
import { eq } from "drizzle-orm";

const CheckoutSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name").max(120),
    email: z.email("Please enter a valid email address"),
    phone: z
      .string()
      .trim()
      .regex(/^[+\d][\d\s-]{8,16}$/, "Please enter a valid phone number"),
    fulfilment: z.enum(["delivery", "pickup"]),
    region: z.string().default(""),
    city: z.string().trim().max(120).default(""),
    address: z.string().trim().max(400).default(""),
    notes: z.string().trim().max(1000).default(""),
    payment: z.enum(["paystack", "cod"]),
    items: z
      .array(z.object({ variantId: z.number().int().positive(), qty: z.number().int().min(1).max(99) }))
      .min(1, "Your cart is empty")
      .max(50),
  })
  .superRefine((v, ctx) => {
    if (v.fulfilment === "delivery") {
      if (!(GHANA_REGIONS as readonly string[]).includes(v.region)) ctx.addIssue({ code: "custom", path: ["region"], message: "Please choose your region" });
      if (v.city.length < 2) ctx.addIssue({ code: "custom", path: ["city"], message: "Please enter your town or city" });
      if (v.address.length < 4) ctx.addIssue({ code: "custom", path: ["address"], message: "Please enter a delivery address or landmark" });
    }
  });

export type CheckoutInput = z.input<typeof CheckoutSchema>;
export type CheckoutResult =
  | { ok: true; redirectTo: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string>; priceChanged?: boolean };

export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const parsed = CheckoutSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const data = parsed.data;
  const settings = await readSettings();

  if (data.payment === "paystack" && !paystackEnabled()) return { ok: false, error: "Online payment isn't available right now. Please choose pay on delivery." };
  if (data.payment === "cod" && !settings.codEnabled) return { ok: false, error: "Pay on delivery isn't available. Please pay online." };
  if (data.fulfilment === "pickup" && !settings.pickupEnabled) return { ok: false, error: "Pickup isn't available. Please choose delivery." };

  // Merge duplicate lines and load the real prices/stock from the database.
  const qtyByVariant = new Map<number, number>();
  for (const i of data.items) qtyByVariant.set(i.variantId, Math.min(99, (qtyByVariant.get(i.variantId) ?? 0) + i.qty));
  const variants = await db.query.productVariants.findMany({
    where: inArray(schema.productVariants.id, [...qtyByVariant.keys()]),
    with: { product: true },
  });
  if (variants.length !== qtyByVariant.size || variants.some((v) => !v.product.active)) {
    return { ok: false, error: "Some items in your cart are no longer available. Please review your cart." };
  }
  for (const v of variants) {
    const qty = qtyByVariant.get(v.id)!;
    if (v.stock !== null && v.stock < qty) {
      return { ok: false, error: v.stock > 0 ? `Only ${v.stock} × ${v.product.name} (${v.label}) left in stock.` : `${v.product.name} (${v.label}) has just sold out.` };
    }
  }

  let deliveryFee = 0;
  let zoneName = "Pickup in Bole";
  if (data.fulfilment === "delivery") {
    const zones = await db.query.deliveryZones.findMany({ where: eq(schema.deliveryZones.active, true) });
    const zone = zones.find((z) => z.regions.includes(data.region));
    if (!zone) return { ok: false, error: `We don't deliver to ${data.region} yet. Please contact us to arrange delivery.`, fieldErrors: { region: "No delivery to this region yet" } };
    deliveryFee = zone.fee;
    zoneName = zone.name;
  }

  const items = variants.map((v) => ({
    productId: v.productId,
    variantId: v.id,
    productName: v.product.name,
    variantLabel: v.label,
    unitPrice: v.price,
    quantity: qtyByVariant.get(v.id)!,
  }));
  const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
  const total = subtotal + deliveryFee;

  const reference = newOrderReference();
  const accessToken = newAccessToken();
  const order = await db.transaction(async (tx) => {
    const [o] = await tx
      .insert(schema.orders)
      .values({
        reference,
        accessToken,
        status: data.payment === "cod" ? "processing" : "pending_payment",
        paymentMethod: data.payment,
        customerName: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone,
        fulfilment: data.fulfilment,
        region: data.fulfilment === "delivery" ? data.region : "",
        city: data.fulfilment === "delivery" ? data.city : "",
        address: data.fulfilment === "delivery" ? data.address : "",
        notes: data.notes,
        zoneName,
        subtotal,
        deliveryFee,
        total,
      })
      .returning();
    await tx.insert(schema.orderItems).values(items.map((i) => ({ ...i, orderId: o.id })));
    return o;
  });

  const orderPage = `/order/${reference}?t=${accessToken}`;

  if (data.payment === "cod") {
    await deductStockOnce(order.id);
    revalidateTag("catalog", "max");
    await notifyNewOrder({ ...order, items });
    return { ok: true, redirectTo: orderPage };
  }

  try {
    const payment = await initializePayment({
      email: order.email,
      amount: total,
      reference,
      callbackUrl: siteUrl(`/api/paystack/callback`),
      metadata: { order_id: order.id, customer: data.name, phone: data.phone },
    });
    return { ok: true, redirectTo: payment.authorization_url };
  } catch (err) {
    console.error(err);
    await db.update(schema.orders).set({ status: "cancelled", adminNotes: "Paystack initialisation failed." }).where(eq(schema.orders.id, order.id));
    return { ok: false, error: "We couldn't start the online payment. Please try again, or choose pay on delivery." };
  }
}
