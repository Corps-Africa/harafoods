"use server";

import { and, eq, isNotNull, sql } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import type { OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { bool, str } from "@/lib/admin";
import { STATUS_LABELS } from "@/lib/orders";
import type { FormState } from "@/components/admin/types";

export async function updateOrder(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, id) });
  if (!order) return { ok: false, message: "Order not found." };

  const status = str(fd, "status") as OrderStatus;
  if (!(status in STATUS_LABELS)) return { ok: false, message: "Choose a valid status." };
  const paid = bool(fd, "paid");

  let restocked = false;
  await db.transaction(async (tx) => {
    // Cancelling an order puts its items back in stock (once).
    if (status === "cancelled" && order.stockDeducted) {
      const items = await tx.query.orderItems.findMany({ where: eq(schema.orderItems.orderId, id) });
      for (const item of items) {
        if (!item.variantId) continue;
        await tx
          .update(schema.productVariants)
          .set({ stock: sql`${schema.productVariants.stock} + ${item.quantity}` })
          .where(and(eq(schema.productVariants.id, item.variantId), isNotNull(schema.productVariants.stock)));
      }
      restocked = true;
    }
    await tx
      .update(schema.orders)
      .set({
        status,
        paid,
        paidAt: paid ? (order.paidAt ?? new Date()) : null,
        adminNotes: str(fd, "adminNotes", 5000),
        updatedAt: new Date(),
        ...(restocked ? { stockDeducted: false } : {}),
      })
      .where(eq(schema.orders.id, id));
  });

  if (restocked) updateTag("catalog");
  else refresh();
  return { ok: true, message: restocked ? "Saved. Items were returned to stock." : "Saved." };
}

export async function setEnquiryRead(id: number, read: boolean) {
  await requireAdmin();
  await db.update(schema.enquiries).set({ read }).where(eq(schema.enquiries.id, id));
  refresh();
}

export async function deleteEnquiry(id: number) {
  await requireAdmin();
  await db.delete(schema.enquiries).where(eq(schema.enquiries.id, id));
  redirect("/admin/enquiries");
}
