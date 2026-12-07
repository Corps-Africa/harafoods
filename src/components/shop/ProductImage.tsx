import Image from "next/image";

/** Product photo with a branded placeholder when none has been uploaded yet. */
export function ProductImage({
  src,
  alt,
  sizes,
  priority,
  className = "",
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) {
    // eslint-disable-next-line @next/next/no-img-element -- static SVG placeholder
    return <img src="/brand/product-placeholder.svg" alt="" className={`size-full object-cover ${className}`} />;
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}
