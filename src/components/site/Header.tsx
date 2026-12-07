import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { CartButton } from "../cart/CartButton";
import { MainNav } from "./MainNav";

export async function Header() {
  const settings = await getSettings();
  return (
    <>
      {settings.announcement && (
        <div className="bg-forest py-2 text-center text-sm text-sun-200">
          <div className="container-x">{settings.announcement}</div>
        </div>
      )}
      <header className="sticky top-0 z-50 border-b border-line/70 bg-cream/95 backdrop-blur-md">
        <div className="container-x flex min-h-[76px] items-center gap-3">
          <Link href="/" className="shrink-0" aria-label="HaRa Foods Ltd — home">
            <Image src="/brand/logo-480.webp" alt="HaRa Foods Ltd — Naturally Solar Dried Goodness" width={138} height={88} priority className="h-auto w-[112px] lg:w-[132px]" />
          </Link>
          <MainNav />
          <div className="ml-auto flex items-center gap-1 lg:ml-2">
            <CartButton />
          </div>
        </div>
      </header>
    </>
  );
}
