import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { ContactList } from "./ContactList";
import { SocialLinks } from "./SocialLinks";
import { FOOTER_COMPANY, FOOTER_HELP } from "./nav";

export async function Footer() {
  const settings = await getSettings();
  return (
    <footer className="relative mt-auto bg-forest pt-16 text-[#CFE0CB] sm:pt-20">
      <div className="absolute inset-x-0 -top-px flex h-1.5" aria-hidden>
        <span className="flex-1 bg-leaf" />
        <span className="flex-1 bg-sun" />
        <span className="flex-1 bg-harvest" />
      </div>
      <div className="container-x grid gap-10 pb-12 md:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_.8fr_1.2fr]">
        <div>
          <span className="mb-5 inline-block rounded-2xl bg-cream px-3.5 py-2.5">
            <Image src="/brand/logo-480.webp" alt="HaRa Foods Ltd" width={150} height={96} className="h-auto w-[150px]" />
          </span>
          <p className="max-w-xs">Nutritious, solar-dried foods made from produce grown by farmers in Ghana&rsquo;s Savannah Region.</p>
          <SocialLinks settings={settings} tone="dark" />
        </div>
        <FooterMenu title="Company" items={FOOTER_COMPANY} />
        <FooterMenu title="Help" items={FOOTER_HELP} />
        <div>
          <h2 className="mb-4 font-sans text-xs font-bold tracking-[0.14em] text-sun uppercase">Get in touch</h2>
          <ContactList settings={settings} tone="dark" />
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-sm text-[#A9C3A4]">
        <div className="container-x flex flex-wrap justify-between gap-x-6 gap-y-2">
          <p>&copy; HaRa Foods Ltd. Proudly made in Bole, Ghana.</p>
          <p>Secure payment by Mobile Money and card via Paystack</p>
        </div>
      </div>
    </footer>
  );
}

function FooterMenu({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-4 font-sans text-xs font-bold tracking-[0.14em] text-sun uppercase">{title}</h2>
      <ul className="grid gap-2.5">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="text-white hover:text-sun hover:underline">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
