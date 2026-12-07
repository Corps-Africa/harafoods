import type { Metadata } from "next";
import { PageBanner } from "@/components/site/PageBanner";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";

export const metadata: Metadata = {
  title: "Wholesale & partnerships",
  description:
    "Bulk supply of solar-dried foods for retailers, distributors, hotels, restaurants, schools and health facilities — and partnerships with organisations that share our mission.",
};

export default function WholesalePage() {
  return (
    <>
      <PageBanner
        title="Wholesale & partnerships"
        intro="Bulk supply for retailers, distributors, hotels, restaurants, schools and health facilities — and partnerships with organisations that share our mission."
        crumbs={[{ href: "/wholesale", label: "Wholesale" }]}
      />
      <section className="section">
        <div className="container-x grid items-start gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
          <div className="prose-hara">
            <p className="eyebrow">Wholesale & institutional supply</p>
            <h2 className="!mt-0 text-3xl">Bring HaRa Foods to your customers</h2>
            <p>We supply solar-dried foods in bulk and retail-ready packs to:</p>
            <ul>
              <li>Retailers and supermarkets</li>
              <li>Distributors</li>
              <li>Restaurants and hotels</li>
              <li>Schools and school-feeding programmes</li>
              <li>Healthcare facilities</li>
            </ul>
            <p>Fill in the form and we’ll reply with our wholesale price list, minimum order quantities and delivery options — usually within 1–2 working days.</p>
            <h3>Partners & investors</h3>
            <p>
              Development organisations, grant providers and investors: choose your organisation type in the form and tell us what you have in mind. We’re happy to share
              our business profile.
            </p>
          </div>
            <WhatsAppButton label="Prefer WhatsApp? Chat with us" message="Hello HaRa Foods, I'd like to ask about wholesale prices." />
          </div>
          <EnquiryForm type="wholesale" />
        </div>
      </section>
    </>
  );
}
