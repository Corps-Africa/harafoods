import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog";
import { inStock, priceRange } from "@/lib/catalog";
import { formatCedis } from "@/lib/money";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product, priority }: { product: CatalogProduct; priority?: boolean }) {
  const range = priceRange(product);
  const available = inStock(product);
  return (
    <article className="group card relative flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <div className="relative aspect-square overflow-hidden bg-sand">
        <ProductImage
          src={product.images[0]?.url}
          alt={product.images[0]?.alt || product.name}
          sizes="(min-width: 1100px) 280px, (min-width: 820px) 33vw, 50vw"
          priority={priority}
          className="transition duration-500 group-hover:scale-[1.03]"
        />
        {!available && <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-bold text-white">Sold out</span>}
      </div>
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {product.category && <p className="mb-1 text-xs font-bold tracking-wider text-harvest uppercase">{product.category.name}</p>}
        <h3 className="mb-1 text-base leading-snug sm:text-lg">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 hover:text-harvest-600">
            {product.name}
          </Link>
        </h3>
        {range && (
          <p className="mt-auto pt-1 font-bold text-harvest-600">
            {range[0] === range[1] ? formatCedis(range[0]) : `${formatCedis(range[0])} – ${formatCedis(range[1])}`}
          </p>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: CatalogProduct[] }) {
  if (!products.length) return <p className="text-ink-soft">No products here yet — please check back soon.</p>;
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
