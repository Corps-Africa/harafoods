"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "../cart/CartProvider";
import { formatCedis } from "@/lib/money";

type Variant = { id: number; label: string; price: number; stock: number | null };

export function AddToCart({
  product,
  variants,
}: {
  product: { id: number; slug: string; name: string; image: string | null };
  variants: Variant[];
}) {
  const { add } = useCart();
  const firstAvailable = variants.find((v) => v.stock === null || v.stock > 0) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const variant = variants.find((v) => v.id === variantId);

  if (!variant) return <p className="text-ink-soft">This product isn&rsquo;t available to order online yet.</p>;
  const soldOut = variant.stock !== null && variant.stock <= 0;
  const maxQty = variant.stock === null ? 99 : Math.max(1, Math.min(99, variant.stock));

  return (
    <div className="my-6">
      <p className="mb-4 text-3xl font-bold text-harvest-600">{formatCedis(variant.price)}</p>

      {variants.length > 1 && (
        <fieldset className="mb-5">
          <legend className="label">Pack size</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => {
              const out = v.stock !== null && v.stock <= 0;
              return (
                <label
                  key={v.id}
                  className={`cursor-pointer rounded-full border-[1.5px] px-4 py-2 font-semibold transition has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-white ${out ? "border-line text-ink-soft line-through" : "border-line bg-white hover:border-leaf"}`}
                >
                  <input
                    type="radio"
                    name="variant"
                    value={v.id}
                    checked={v.id === variantId}
                    onChange={() => {
                      setVariantId(v.id);
                      setQty(1);
                      setAdded(false);
                    }}
                    className="sr-only"
                  />
                  {v.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      {variants.length === 1 && <p className="mb-4 text-ink-soft">Pack size: <strong className="text-ink">{variant.label}</strong></p>}

      {variant.stock !== null && variant.stock > 0 && variant.stock <= 10 && <p className="mb-3 text-sm font-bold text-harvest-600">Only {variant.stock} left</p>}

      <div className="flex flex-wrap items-stretch gap-3">
        <div className="flex items-center rounded-full border-[1.5px] border-line bg-white">
          <button type="button" className="size-12 rounded-full text-xl font-bold text-forest disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
            −
          </button>
          <span className="w-8 text-center font-bold" aria-live="polite">
            {qty}
          </span>
          <button type="button" className="size-12 rounded-full text-xl font-bold text-forest disabled:opacity-40" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} aria-label="Increase quantity">
            +
          </button>
        </div>
        <button
          type="button"
          className="btn-primary min-w-56 flex-1"
          disabled={soldOut}
          onClick={() => {
            add({ variantId: variant.id, productId: product.id, slug: product.slug, name: product.name, variantLabel: variant.label, price: variant.price, image: product.image }, qty);
            setAdded(true);
          }}
        >
          {soldOut ? "Sold out" : "Add to cart"}
        </button>
      </div>

      {added && (
        <p className="mt-4 rounded-xl border border-[#B8DDB0] bg-[#E6F4E2] px-4 py-3 text-[#134A1C]" role="status">
          Added to your cart.{" "}
          <Link href="/cart" className="font-bold underline">
            View cart &amp; checkout →
          </Link>
        </p>
      )}
    </div>
  );
}
