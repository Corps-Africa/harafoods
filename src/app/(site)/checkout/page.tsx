import type { Metadata } from "next";
import { getDeliveryZones } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { paystackEnabled } from "@/lib/paystack";
import { PageBanner } from "@/components/site/PageBanner";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const [zones, settings] = await Promise.all([getDeliveryZones(), getSettings()]);
  return (
    <>
      <PageBanner title="Checkout" />
      <section className="container-x pt-10 pb-20">
        <CheckoutForm
          zones={zones.map((z) => ({ name: z.name, regions: z.regions, fee: z.fee, eta: z.eta }))}
          pickup={settings.pickupEnabled ? settings.pickupLabel : null}
          cod={settings.codEnabled ? settings.codLabel : null}
          paystack={paystackEnabled()}
        />
      </section>
    </>
  );
}
