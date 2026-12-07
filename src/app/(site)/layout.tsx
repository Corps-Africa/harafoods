import { CartProvider } from "@/components/cart/CartProvider";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <CartProvider>
      <a href="#main" className="sr-only z-[100] rounded-lg bg-forest px-4 py-2.5 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <WhatsAppFloat />
    </CartProvider>
  );
}
