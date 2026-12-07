import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, isNotNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { OrderStatus } from "@/db/schema";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newOrderReference(): string {
  const bytes = randomBytes(6);
  return "HR-" + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function newAccessToken(): string {
  return randomBytes(18).toString("base64url");
}

/** Deducts stock for an order exactly once (guarded by orders.stock_deducted). */
export async function deductStockOnce(orderId: number): Promise<boolean> {
  return db.transaction(async (tx) => {
    const claimed = await tx
      .update(schema.orders)
      .set({ stockDeducted: true })
      .where(and(eq(schema.orders.id, orderId), eq(schema.orders.stockDeducted, false)))
      .returning({ id: schema.orders.id });
    if (!claimed.length) return false;
    const items = await tx.query.orderItems.findMany({ where: eq(schema.orderItems.orderId, orderId) });
    for (const item of items) {
      if (!item.variantId) continue;
      await tx
        .update(schema.productVariants)
        .set({ stock: sql`greatest(${schema.productVariants.stock} - ${item.quantity}, 0)` })
        .where(and(eq(schema.productVariants.id, item.variantId), isNotNull(schema.productVariants.stock)));
    }
    return true;
  });
}

/** Marks a Paystack order as paid (idempotent). Returns the order if this call changed it. */
export async function markOrderPaid(reference: string, amountPaid: number) {
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.reference, reference) });
  if (!order) return null;
  if (order.paid) return null;
  if (amountPaid < order.total) {
    console.error(`Order ${reference}: paid ${amountPaid} but total is ${order.total}`);
    await db.update(schema.orders).set({ adminNotes: `${order.adminNotes}\nPaystack amount ${amountPaid} did not match total ${order.total}.`.trim() }).where(eq(schema.orders.id, order.id));
    return null;
  }
  const updated = await db
    .update(schema.orders)
    .set({ paid: true, paidAt: new Date(), status: "processing", paystackReference: reference, updatedAt: new Date() })
    .where(and(eq(schema.orders.id, order.id), eq(schema.orders.paid, false)))
    .returning();
  if (!updated.length) return null;
  await deductStockOnce(order.id);
  return updated[0];
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Awaiting payment",
  processing: "Processing",
  out_for_delivery: "Out for delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};
