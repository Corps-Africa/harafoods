import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProduct, getProductSlugs, getRelatedProducts } from "@/lib/catalog";
import { getSettings, whatsappUrl } from "@/lib/settings";
import { RichText } from "@/lib/text";
import { ProductGrid } from "@/components/shop/ProductCard";
import { AddToCart } from "@/components/shop/AddToCart";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { CheckIcon, WhatsAppIcon } from "@/components/site/icons";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "placeholder" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  const image = product.images[0]?.url;
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: image ? { images: [{ url: image }] } : undefined,
  };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<div className="container-x min-h-[70vh] py-10" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!product) notFound();
  const related = await getRelatedProducts(product.id, product.categoryId);
  const wa = whatsappUrl(settings.whatsapp, `Hello HaRa Foods, I have a question about ${product.name}.`);

  const details = [
    { title: "About this product", text: product.description },
    { title: "How to use", text: product.usage },
    { title: "Ingredients", text: product.ingredients },
    { title: "Storage", text: product.storage },
  ].filter((d) => d.text.trim());

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.images.map((i) => i.url),
    brand: { "@type": "Brand", name: "HaRa Foods" },
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      name: v.label,
      price: (v.price / 100).toFixed(2),
      priceCurrency: "GHS",
      availability: v.stock === null || v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    })),
  };

  return (
    <>
      <div className="container-x pt-6 pb-16">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-ink-soft">
          <Link href="/" className="hover:text-leaf hover:underline">Home</Link> / <Link href="/shop" className="hover:text-leaf hover:underline">Shop</Link>
          {product.category && (
            <>
              {" / "}
              <Link href={`/shop/${product.category.slug}`} className="hover:text-leaf hover:underline">
                {product.category.name}
              </Link>
            </>
          )}
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <ProductGallery images={product.images.map((i) => ({ url: i.url, alt: i.alt || product.name }))} />

          <div>
            <h1 className="mb-3 text-4xl font-extrabold sm:text-5xl">{product.name}</h1>
            <p className="text-lg text-ink-soft">{product.shortDescription}</p>

            <AddToCart
              product={{ id: product.id, slug: product.slug, name: product.name, image: product.images[0]?.url ?? null }}
              variants={product.variants.map((v) => ({ id: v.id, label: v.label, price: v.price, stock: v.stock }))}
            />

            <ul className="mb-5 grid gap-2.5 rounded-2xl bg-white p-5 text-[0.96rem]">
              {["Solar-dried in Bole, Savannah Region", "Delivery across Ghana", "Pay securely with Mobile Money or card"].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <span className="grid size-5 place-items-center rounded-full bg-leaf text-white">
                    <CheckIcon width={11} height={11} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>

            <p className="mb-5 text-[0.96rem] text-ink-soft">
              Buying for a shop, school, hotel or distributor?{" "}
              <Link href="/wholesale" className="font-bold text-leaf underline">
                Request wholesale prices →
              </Link>
            </p>
            {wa && (
              <a href={wa} target="_blank" rel="noopener" className="btn btn-sm border-[#25D366] bg-white text-[#128C4A] hover:bg-[#E9FBEF]">
                <WhatsAppIcon /> Ask about this product on WhatsApp
              </a>
            )}
          </div>
        </div>

        {details.length > 0 && (
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {details.map((d) => (
              <section key={d.title} className="rounded-[18px] bg-white p-6 sm:p-8">
                <h2 className="mb-3 text-2xl">{d.title}</h2>
                <RichText text={d.text} className="prose-hara" />
              </section>
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section className="bg-sand py-14">
          <div className="container-x">
            <h2 className="mb-8 text-3xl">You may also like</h2>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
