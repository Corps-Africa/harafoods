import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategories, getProducts } from "@/lib/catalog";
import { PageBanner } from "@/components/site/PageBanner";
import { ProductGrid } from "@/components/shop/ProductCard";
import { CategoryChips } from "../CategoryChips";

export async function generateStaticParams() {
  const cats = await getCategories();
  return cats.length ? cats.map((c) => ({ category: c.slug })) : [{ category: "all" }];
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const cat = (await getCategories()).find((c) => c.slug === category);
  return cat ? { title: cat.name, description: cat.description } : {};
}

export default function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: { params: PageProps<"/shop/[category]">["params"] }) {
  const { category } = await params;
  const cat = (await getCategories()).find((c) => c.slug === category);
  if (!cat) notFound();
  const products = await getProducts(category);
  return (
    <>
      <PageBanner title={cat.name} intro={cat.description} crumbs={[{ href: "/shop", label: "Shop" }, { href: `/shop/${cat.slug}`, label: cat.name }]} />
      <section className="container-x pt-10 pb-20">
        <CategoryChips active={cat.slug} />
        <ProductGrid products={products} />
      </section>
    </>
  );
}
