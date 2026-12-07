import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { markOrderPaid } from "@/lib/orders";
import { verifyPayment } from "@/lib/paystack";
import { notifyNewOrder } from "@/lib/notify";

/** Paystack sends the customer back here after paying. We verify with Paystack before trusting it. */
export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference") || request.nextUrl.searchParams.get("trxref");
  if (!reference) return NextResponse.redirect(new URL("/cart", request.url));

  const order = await db.query.orders.findFirst({ where: eq(schema.orders.reference, reference) });
  if (!order) return NextResponse.redirect(new URL("/cart", request.url));

  try {
    const tx = await verifyPayment(reference);
    if (tx.status === "success" && tx.currency === "GHS") {
      const updated = await markOrderPaid(reference, tx.amount);
      if (updated) {
        revalidateTag("catalog", "max");
        const items = await db.query.orderItems.findMany({ where: eq(schema.orderItems.orderId, updated.id) });
        await notifyNewOrder({ ...updated, items });
      }
    }
  } catch (err) {
    console.error("Paystack verify failed", err);
  }

  return NextResponse.redirect(new URL(`/order/${order.reference}?t=${order.accessToken}`, request.url));
}
