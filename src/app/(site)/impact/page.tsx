import type { Metadata } from "next";
import { PageBanner, SectionHead } from "@/components/site/PageBanner";
import { CtaBand } from "@/components/site/CtaBand";
import { Testimonials } from "@/components/site/Testimonials";

export const metadata: Metadata = {
  title: "Our impact",
  description: "Reducing post-harvest losses, improving nutrition and creating opportunities for women, young people and farmers in the Savannah Region.",
};

const PILLARS = [
  { title: "Reducing post-harvest losses", body: "By buying surplus produce at harvest and drying it, we keep food in the food system and give farmers a reliable market.", accent: "border-sun" },
  { title: "Improving nutrition", body: "Dried fruits, vegetables and powders make nutritious ingredients available all year — for households, schools and health facilities.", accent: "border-leaf" },
  { title: "Empowering women & youth", body: "Processing, packaging and distribution create skilled jobs and business opportunities for women and young people in our community.", accent: "border-harvest" },
  { title: "Using clean energy", body: "Solar drying uses the sun instead of firewood or grid electricity, lowering costs and environmental impact.", accent: "border-sky" },
];

// Replace "[#]" with real figures from HaRa Foods.
const STATS = [
  { value: "[#]", label: "farmers we buy from" },
  { value: "[#] kg", label: "produce saved from waste" },
  { value: "[#]", label: "women & young people employed" },
  { value: "[#]", label: "shops & institutions supplied" },
];

export default function ImpactPage() {
  return (
    <>
      <PageBanner
        title="Our impact"
        intro="Reducing post-harvest losses, improving nutrition and creating opportunities for women, young people and farmers in the Savannah Region."
        crumbs={[{ href: "/impact", label: "Our impact" }]}
      />

      <section className="section">
        <div className="container-x">
          <SectionHead
            eyebrow="Why it matters"
            title="Good food shouldn’t go to waste"
            lead="In the Savannah Region, much of what farmers grow is harvested in a short season. Without ways to store or process it, produce spoils — farmers lose income and families lose access to nutritious food later in the year."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <div key={p.title} className={`card border-t-4 p-6 ${p.accent}`}>
                <h3 className="mb-2 text-xl">{p.title}</h3>
                <p className="text-ink-soft">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-forest text-[#D3E3CF]">
        <div className="container-x">
          <p className="eyebrow text-sun">Progress so far</p>
          <h2 className="mb-3 text-3xl text-white sm:text-4xl">Our impact in numbers</h2>
          <p className="mb-10 max-w-2xl">Figures to be supplied by HaRa Foods and updated as we grow.</p>
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col-reverse rounded-2xl border border-white/15 bg-white/5 p-6">
                <dt className="text-[#D3E3CF]">{s.label}</dt>
                <dd className="font-display text-5xl font-extrabold text-sun">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHead eyebrow="Impact stories" title="Voices from our community" />
          <Testimonials limit={6} />
        </div>
      </section>

      <section className="section bg-sand">
        <div className="container-x">
          <SectionHead
            eyebrow="Partners"
            title="Who we work with"
            lead="Logos and short descriptions of partners, funders and programmes HaRa Foods has worked with — to be supplied by HaRa Foods."
          />
        </div>
      </section>

      <CtaBand
        title="Invest in a more food-secure Northern Ghana"
        body="We welcome conversations with investors, development partners and grant providers who want to scale solutions to post-harvest loss and malnutrition."
        actions={[{ href: "/wholesale", label: "Get in touch" }]}
      />
    </>
  );
}
