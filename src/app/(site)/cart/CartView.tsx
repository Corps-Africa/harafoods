"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { formatCedis } from "@/lib/money";

export function CartView() {
  const { lines, ready, subtotal, setQty, remove } = useCart();

  if (!ready) return <div className="min-h-64" />;
  if (!lines.length) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <h2 className="mb-2 text-2xl">Your cart is empty</h2>
        <p className="mb-6 text-ink-soft">Have a look at our solar-dried fruits, powders and spices.</p>
        <Link href="/shop" className="btn-primary">
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="card divide-y divide-line">
        {lines.map((l) => (
          <li key={l.variantId} className="flex gap-4 p-4 sm:p-5">
            <Link href={`/products/${l.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-sand sm:size-24">
              {l.image ? (
                <Image src={l.image} alt="" fill sizes="96px" className="object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/brand/product-placeholder.svg" alt="" className="size-full object-cover" />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <Link href={`/products/${l.slug}`} className="font-display text-lg font-bold text-forest hover:text-harvest-600">
                  {l.name}
                </Link>
                <p className="text-sm text-ink-soft">
                  {l.variantLabel} · {formatCedis(l.price)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-full border-[1.5px] border-line bg-white">
                  <button type="button" className="size-10 rounded-full text-lg font-bold text-forest" onClick={() => setQty(l.variantId, l.qty - 1)} aria-label={`Decrease ${l.name}`}>
                    −
                  </button>
                  <span className="w-7 text-center font-bold">{l.qty}</span>
                  <button type="button" className="size-10 rounded-full text-lg font-bold text-forest" onClick={() => setQty(l.variantId, l.qty + 1)} aria-label={`Increase ${l.name}`}>
                    +
                  </button>
                </div>
                <p className="w-24 text-right font-bold">{formatCedis(l.price * l.qty)}</p>
                <button type="button" onClick={() => remove(l.variantId)} className="text-sm text-ink-soft underline hover:text-harvest-600">
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="card p-6 lg:sticky lg:top-28">
        <h2 className="mb-4 text-2xl">Summary</h2>
        <div className="flex justify-between border-b border-line pb-3">
          <span>Subtotal</span>
          <strong>{formatCedis(subtotal)}</strong>
        </div>
        <p className="mt-3 mb-5 text-sm text-ink-soft">Delivery is calculated at checkout from your region. Free pickup in Bole.</p>
        <Link href="/checkout" className="btn-primary w-full">
          Continue to checkout
        </Link>
        <Link href="/shop" className="mt-3 block text-center text-sm font-semibold text-leaf underline">
          Keep shopping
        </Link>
      </aside>
    </div>
  );
}
