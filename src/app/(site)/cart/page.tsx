import type { Metadata } from "next";
import { PageBanner } from "@/components/site/PageBanner";
import { CartView } from "./CartView";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageBanner title="Your cart" />
      <section className="container-x pt-10 pb-20">
        <CartView />
      </section>
    </>
  );
}
