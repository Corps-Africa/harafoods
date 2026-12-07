"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { CartIcon } from "../site/icons";

export function CartButton() {
  const { count, ready } = useCart();
  return (
    <Link
      href="/cart"
      className="relative inline-flex size-11 items-center justify-center rounded-full text-forest hover:bg-sand"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
    >
      <CartIcon width={22} height={22} />
      {ready && count > 0 && (
        <span className="absolute top-0.5 right-0 min-w-5 rounded-full bg-harvest px-1.5 text-center text-[0.72rem] leading-5 font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
