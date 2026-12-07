import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { getDeliveryZones } from "@/lib/catalog";
import { formatCedis } from "@/lib/money";

export const metadata: Metadata = { title: "Delivery & returns", description: "Where we deliver, how much it costs and our returns policy." };

export default async function DeliveryPage() {
  const zones = await getDeliveryZones();
  return (
    <LegalPage title="Delivery & returns" href="/delivery-returns">
      <h2>Delivery</h2>
      <ul>
        <li>We deliver to all regions of Ghana. Delivery fees are shown at checkout before you pay.</li>
        <li>Savannah Region: delivered directly by our team. Other regions: sent by bus courier — we’ll share the waybill and pickup details.</li>
        <li>Free pickup is available from our facility in Bole.</li>
        <li>Orders are usually dispatched within 1–3 working days of payment (or confirmation, for pay-on-delivery orders).</li>
      </ul>
      {zones.length > 0 && (
        <>
          <h3>Delivery fees</h3>
          <div className="not-prose overflow-x-auto">
            <table className="w-full border-collapse text-left text-[0.98rem]">
              <thead>
                <tr className="border-b-2 border-line">
                  <th className="py-2 pr-4">Zone</th>
                  <th className="py-2 pr-4">Regions</th>
                  <th className="py-2 pr-4">Fee</th>
                  <th className="py-2">Typical time</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => (
                  <tr key={z.id} className="border-b border-line align-top">
                    <td className="py-2 pr-4 font-semibold">{z.name}</td>
                    <td className="py-2 pr-4">{z.regions.join(", ")}</td>
                    <td className="py-2 pr-4 whitespace-nowrap">{formatCedis(z.fee)}</td>
                    <td className="py-2">{z.eta || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <h2>Returns & refunds</h2>
      <p>
        Because our products are food, we can’t accept returns of opened packs. If your order arrives damaged, incorrect or past its best-before date, contact us within
        48 hours with a photo and your order number, and we’ll replace the item or refund you.
      </p>
      <p>Refunds for online payments are made back to the original payment method (Mobile Money or card) through Paystack.</p>
    </LegalPage>
  );
}
