import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { markOrderPaid } from "@/lib/orders";
import { validWebhookSignature, verifyPayment } from "@/lib/paystack";
import { notifyNewOrder } from "@/lib/notify";

/**
 * Paystack webhook (set in Paystack Dashboard → Settings → API Keys & Webhooks):
 *   https://<your-domain>/api/paystack/webhook
 * Confirms payments even if the customer closes the browser before returning to the site.
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validWebhookSignature(raw, request.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const event = JSON.parse(raw) as { event: string; data?: { reference?: string } };
  if (event.event === "charge.success" && event.data?.reference) {
    const tx = await verifyPayment(event.data.reference);
    if (tx.status === "success" && tx.currency === "GHS") {
      const updated = await markOrderPaid(tx.reference, tx.amount);
      if (updated) {
        revalidateTag("catalog", "max");
        const items = await db.query.orderItems.findMany({ where: eq(schema.orderItems.orderId, updated.id) });
        await notifyNewOrder({ ...updated, items });
      }
    }
  }
  return NextResponse.json({ ok: true });
}
