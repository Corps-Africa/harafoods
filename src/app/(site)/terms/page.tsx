import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Terms & conditions" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms & conditions" href="/terms">
      <h2>About us</h2>
      <p>This website is operated by HaRa Foods Ltd, Bole, Savannah Region, Ghana. Contact: harafoodsltd@gmail.com.</p>
      <h2>Orders</h2>
      <p>
        All orders are subject to availability. Prices are in Ghana cedis (GH₵). We may cancel an order and refund any payment if a product is unavailable or a price was
        displayed in error.
      </p>
      <h2>Payment</h2>
      <p>Online payments are processed securely by Paystack. Pay-on-delivery orders must be paid in full when the order is handed over.</p>
      <h2>Delivery, returns and refunds</h2>
      <p>
        See our <Link href="/delivery-returns">Delivery &amp; returns</Link> page.
      </p>
      <h2>Product information</h2>
      <p>
        We take care to describe our products accurately. Product photos are for illustration; packaging may vary. Always read the label for ingredients and allergen
        information.
      </p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Republic of Ghana.</p>
    </LegalPage>
  );
}
