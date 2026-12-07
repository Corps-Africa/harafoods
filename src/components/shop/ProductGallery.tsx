"use client";

import { useState } from "react";
import { ProductImage } from "./ProductImage";

export function ProductGallery({ images }: { images: { url: string; alt: string }[] }) {
  const [active, setActive] = useState(0);
  const current = images[active];
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[18px] bg-sand">
        <ProductImage src={current?.url} alt={current?.alt ?? ""} sizes="(min-width: 1024px) 600px, 100vw" priority />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-2.5">
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className="relative block size-18 overflow-hidden rounded-xl border-2 border-transparent bg-sand aria-[current=true]:border-leaf"
              >
                <ProductImage src={img.url} alt="" sizes="72px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
