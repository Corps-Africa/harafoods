import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageBanner } from "@/components/site/PageBanner";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Everything you need to know about HaRa Foods products, delivery and payment.",
};

const FAQ: { group: string; items: { q: string; a: ReactNode; text: string }[] }[] = [
  {
    group: "Products",
    items: [
      qa("What does “solar dried” mean?", "We dry fresh produce in solar dehydrators that use heat from the sun to remove moisture. This preserves the food naturally so it keeps for much longer than fresh produce."),
      qa("How long do your products last?", "Shelf life depends on the product and is printed on every pack. [To be confirmed by HaRa Foods: typical shelf life per product.]"),
      qa("How should I store them?", "Keep packs sealed in a cool, dry place away from direct sunlight. After opening, reseal tightly or transfer to an airtight container."),
      qa("Do you add preservatives or sugar?", "[To be confirmed by HaRa Foods for each product.] Ingredients are listed on each product page and pack."),
    ],
  },
  {
    group: "Orders & delivery",
    items: [
      qa("Where do you deliver?", "We deliver across Ghana. Orders within the Savannah Region are delivered directly; orders to other regions are sent by trusted bus courier. You can also pick up for free from our facility in Bole."),
      qa("How much is delivery and how long does it take?", "Delivery fees are calculated at checkout based on your region. Most orders are dispatched within 1–3 working days. [Delivery times and fees to be confirmed.]"),
      qa("Can I track my order?", "Yes. You’ll receive order updates by email, and we’ll call or WhatsApp you to arrange delivery."),
    ],
  },
  {
    group: "Payment",
    items: [
      qa("How can I pay?", "Pay online with MTN MoMo, Telecel Cash, AirtelTigo Money, Visa or Mastercard through Paystack, or pay on delivery in cash or by Mobile Money."),
      qa("Is online payment secure?", "Yes. Online payments are processed by Paystack, a licensed payment provider. We never see or store your card or wallet details."),
    ],
  },
  {
    group: "Wholesale & partnerships",
    items: [
      {
        q: "Do you sell in bulk?",
        text: "Yes — we supply retailers, distributors, hotels, restaurants, schools and health facilities. Request wholesale prices on our Wholesale page.",
        a: (
          <>
            Yes — we supply retailers, distributors, hotels, restaurants, schools and health facilities. <Link href="/wholesale">Request wholesale prices</Link>.
          </>
        ),
      },
      {
        q: "I’m a farmer. Can I sell my produce to HaRa Foods?",
        text: "We’re always looking to work with more farmers in the Savannah Region. Contact us with what you grow and where you’re based.",
        a: (
          <>
            We’re always looking to work with more farmers in the Savannah Region. <Link href="/contact">Contact us</Link> with what you grow and where you’re based.
          </>
        ),
      },
    ],
  },
];

function qa(q: string, a: string) {
  return { q, a, text: a };
}

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.flatMap((g) => g.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.text } }))),
  };
  return (
    <>
      <PageBanner title="Frequently asked questions" intro="Everything you need to know about our products, delivery and payment." crumbs={[{ href: "/faq", label: "FAQ" }]} />
      <section className="section">
        <div className="container-x max-w-3xl">
          {FAQ.map((g) => (
            <div key={g.group} className="mb-10">
              <h2 className="mb-4 text-2xl sm:text-3xl">{g.group}</h2>
              <div className="grid gap-3">
                {g.items.map((i) => (
                  <details key={i.q} className="group card px-5 py-1 open:pb-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 font-bold text-forest [&::-webkit-details-marker]:hidden">
                      {i.q}
                      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-sand text-lg transition group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="prose-hara text-ink-soft">{i.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
          <p className="prose-hara">
            Still have a question? <Link href="/contact">Get in touch</Link> — we’re happy to help.
          </p>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
