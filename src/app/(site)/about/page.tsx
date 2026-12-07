import type { Metadata } from "next";
import { PageBanner, SectionHead } from "@/components/site/PageBanner";
import { CtaBand, ToConfirm } from "@/components/site/CtaBand";

export const metadata: Metadata = {
  title: "About us",
  description: "We’re a Ghanaian agribusiness turning local harvests into nutritious, solar-dried foods — and better livelihoods for our community.",
};

const TEAM = [
  { name: "Diana Rashida Rashid", role: "Founder & CEO", bio: "Short bio to be supplied by HaRa Foods" },
  { name: "Team member", role: "Role", bio: "Short bio to be supplied" },
  { name: "Team member", role: "Role", bio: "Short bio to be supplied" },
];

export default function AboutPage() {
  return (
    <>
      <PageBanner
        title="About HaRa Foods"
        intro="We’re a Ghanaian agribusiness turning local harvests into nutritious, solar-dried foods — and better livelihoods for our community."
        crumbs={[{ href: "/about", label: "About" }]}
      />

      <section className="section">
        <div className="container-x grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
          <div className="prose-hara">
            <p className="eyebrow">Our story</p>
            <h2 className="!mt-0 text-3xl sm:text-4xl">Born in Bole, built around the harvest</h2>
            <p>
              HaRa Foods Ltd is an agribusiness and food-processing enterprise based in Bole, in Ghana’s Savannah Region. We started with a simple observation: in our
              community, good food is lost every season because there is no way to keep it — while many families still struggle to get enough nutritious food.
            </p>
            <p>
              So we set out to bridge that gap. Using sustainable processing technologies, including solar dehydration, we transform locally available produce into
              nutritious, convenient and value-added food products that last.
            </p>
            <p>
              <ToConfirm>To be confirmed: founding year and a few lines of the founder’s personal story</ToConfirm>
            </p>
          </div>
          <div className="hero-art aspect-square w-full" role="img" aria-label="Illustration of the sun drying fresh produce" />
        </div>
      </section>

      <section className="section bg-sand">
        <div className="container-x grid gap-6 md:grid-cols-3">
          <div className="card p-7">
            <p className="eyebrow">Mission</p>
            <h3 className="mb-2 text-2xl">What we do every day</h3>
            <p>To reduce post-harvest losses and fight malnutrition by turning local produce into nutritious, convenient foods — using clean, sustainable processing.</p>
          </div>
          <div className="card p-7">
            <p className="eyebrow">Vision</p>
            <h3 className="mb-2 text-2xl">Where we are going</h3>
            <p>
              A Northern Ghana where every harvest feeds more people, farmers earn more from what they grow, and nutritious food is within everyone’s reach.{" "}
              <ToConfirm>Vision statement to be confirmed</ToConfirm>
            </p>
          </div>
          <div className="card p-7">
            <p className="eyebrow">Values</p>
            <h3 className="mb-2 text-2xl">How we work</h3>
            <ul className="list-disc pl-5">
              <li>Quality and food safety first</li>
              <li>Fair partnerships with farmers</li>
              <li>Opportunity for women and youth</li>
              <li>Care for the environment</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHead eyebrow="Leadership" title="The people behind HaRa Foods" lead="A growing team of food processors, farmers’ partners and community builders." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m, i) => (
              <div key={i} className="card p-7 text-center">
                <div className="mx-auto mb-4 grid size-28 place-items-center rounded-full bg-sand text-sm text-ink-soft">Photo coming soon</div>
                <h3 className="text-xl">{i === 0 ? m.name : <ToConfirm>{m.name}</ToConfirm>}</h3>
                <p className="mb-2 font-semibold text-harvest-600">{i === 0 ? m.role : <ToConfirm>{m.role}</ToConfirm>}</p>
                <p className="text-ink-soft">
                  <ToConfirm>{m.bio}</ToConfirm>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Want to work with us?"
        body="We partner with farmers, buyers, development organisations and investors who share our goals."
        actions={[
          { href: "/wholesale", label: "Partner with us" },
          { href: "/shop", label: "Shop products", ghost: true },
        ]}
      />
    </>
  );
}
