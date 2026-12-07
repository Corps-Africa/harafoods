import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { PageBanner } from "@/components/site/PageBanner";
import { ProductGrid } from "@/components/shop/ProductCard";
import { CategoryChips } from "./CategoryChips";

export const metadata: Metadata = {
  title: "Shop",
  description: "Solar-dried fruits, vegetable powders, spices and drink mixes made in Bole, Savannah Region. Delivery across Ghana; pay with Mobile Money or card.",
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <>
      <PageBanner title="Shop" intro="Solar-dried fruits, vegetable powders, spices and drink mixes — made in Bole from produce grown by local farmers." crumbs={[{ href: "/shop", label: "Shop" }]} />
      <section className="container-x pt-10 pb-20">
        <CategoryChips />
        <ProductGrid products={products} />
      </section>
    </>
  );
}
