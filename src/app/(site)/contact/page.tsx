import type { Metadata } from "next";
import { PageBanner } from "@/components/site/PageBanner";
import { ContactList } from "@/components/site/ContactList";
import { SocialLinks } from "@/components/site/SocialLinks";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get in touch with HaRa Foods Ltd in Bole, Savannah Region — customers, farmers, buyers and partners alike.",
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <>
      <PageBanner
        title="Contact us"
        intro="We’d love to hear from you — customers, farmers, buyers and partners alike."
        crumbs={[{ href: "/contact", label: "Contact" }]}
      />
      <section className="section">
        <div className="container-x grid items-start gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="mb-3 text-3xl">Talk to us</h2>
            <p className="mb-6 text-ink-soft">Questions about a product, an order or a partnership? Send us a message, call, or chat on WhatsApp.</p>
            <ContactList settings={settings} />
            <div className="my-6">
              <WhatsAppButton />
            </div>
            <SocialLinks settings={settings} />
          </div>
          <EnquiryForm type="contact" />
        </div>
      </section>
      {settings.mapQuery && (
        <section className="pb-14 sm:pb-20">
          <div className="container-x">
            <iframe
              title={`Map showing ${settings.address || settings.mapQuery}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&z=13&output=embed`}
              className="h-[420px] w-full rounded-[18px] border-0 shadow-[var(--shadow-card)]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      )}
    </>
  );
}
