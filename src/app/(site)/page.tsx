import Link from "next/link";
import { getFeaturedProducts, getPosts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { ProductGrid } from "@/components/shop/ProductCard";
import { SectionHead } from "@/components/site/PageBanner";
import { Testimonials } from "@/components/site/Testimonials";
import { PostCard } from "@/components/site/PostCard";
import { InstagramIcon } from "@/components/site/icons";

const VALUES = [
  { title: "Powered by the sun", body: "Our solar dehydration preserves fresh produce with clean energy, locking in flavour and extending shelf life.", accent: "border-sun" },
  { title: "Sourced from local farmers", body: "We buy from smallholder farmers in the Savannah Region, building reliable markets for their harvests.", accent: "border-leaf" },
  { title: "Nutritious & convenient", body: "Ready-to-use fruits, vegetables, powders and mixes that make healthy eating easier every day.", accent: "border-harvest" },
  { title: "Less food wasted", body: "Drying surplus produce at harvest time reduces post-harvest losses and keeps good food in the food system.", accent: "border-sky" },
];

const STEPS = [
  { title: "Sourced locally", body: "Fresh, in-season produce is bought directly from farmers in and around Bole." },
  { title: "Cleaned & prepared", body: "Produce is sorted, washed and cut by our processing team." },
  { title: "Solar dried", body: "Our solar dehydrators gently remove moisture using clean energy from the sun." },
  { title: "Packed & delivered", body: "Products are packed, labelled and sent to homes, shops and institutions across Ghana." },
];

const PILLARS = [
  { title: "Reducing post-harvest losses", body: "Surplus produce is dried and preserved instead of spoiling." },
  { title: "Improving nutrition", body: "Nutritious, shelf-stable foods for families, schools and health facilities." },
  { title: "Creating livelihoods", body: "Fair markets for farmers and jobs for women and young people." },
];

export default async function HomePage() {
  const [products, posts, settings] = await Promise.all([getFeaturedProducts(8), getPosts(3), getSettings()]);

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden bg-[radial-gradient(1200px_520px_at_85%_10%,rgb(246_180_44/0.35),transparent_60%),linear-gradient(180deg,#FFF3DA,var(--color-cream))] pt-10 pb-12 sm:pt-16 lg:pt-20 lg:pb-28">
        <div className="container-x grid items-center gap-10 md:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="eyebrow">Solar-dried in Bole, Savannah Region</p>
            <h1 className="mb-5 text-[2.5rem] font-extrabold sm:text-6xl lg:text-[4rem]">
              Naturally <span className="text-harvest">solar-dried</span> goodness from Northern Ghana
            </h1>
            <p className="lead mb-8 max-w-[34em]">
              We turn fresh produce from local farmers into nutritious, convenient foods — preserved with the power of the sun, so less of every harvest goes to waste.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary">
                Shop our products
              </Link>
              <Link href="/wholesale" className="btn-ghost">
                Wholesale &amp; partnerships
              </Link>
            </div>
            <p className="mt-6 text-sm text-ink-soft">Pay with Mobile Money or card · Delivery across Ghana</p>
          </div>
          <div className="hero-art mx-auto aspect-[8/7] w-full max-w-[340px] md:max-w-none" role="img" aria-label="Illustration: the sun drying fruit and vegetables under a solar panel" />
        </div>
      </section>

      {/* Values */}
      <section className="relative z-10 md:-mt-14">
        <div className="container-x grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.title} className={`card border-t-4 p-6 ${v.accent}`}>
              <h3 className="mb-1.5 text-lg">{v.title}</h3>
              <p className="text-[0.98rem] text-ink-soft">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="section">
        <div className="container-x">
          <SectionHead eyebrow="Our products" title="Shop the solar-dried range" lead="Dried fruits, vegetable powders, spices and drink mixes — made in small batches in Bole." />
          <ProductGrid products={products} />
          <div className="mt-10 text-center">
            <Link href="/shop" className="btn-ghost">
              View all products
            </Link>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section bg-sand">
        <div className="container-x">
          <SectionHead eyebrow="How it works" title="From farm to pantry" lead="Every HaRa product follows the same simple journey." center />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-[18px] bg-white p-6">
                <span className="mb-4 grid size-9 place-items-center rounded-full bg-sun font-display font-extrabold text-forest">{i + 1}</span>
                <h3 className="mb-1.5 text-lg">{s.title}</h3>
                <p className="text-[0.98rem] text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Impact */}
      <section className="section bg-[radial-gradient(800px_400px_at_100%_0%,rgb(246_180_44/0.22),transparent_60%)] bg-forest text-[#D3E3CF]">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[.75fr_1fr]">
          <div>
            <p className="eyebrow text-sun">Our impact</p>
            <h2 className="mb-4 text-3xl text-white sm:text-4xl">Food security starts at harvest</h2>
            <p className="mb-8 text-lg">
              Across Northern Ghana, a large share of fruits and vegetables is lost between the farm and the market. HaRa Foods exists to change that — while improving nutrition and creating jobs for women and young people.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/impact" className="btn-primary">
                See our impact
              </Link>
              <Link href="/wholesale" className="btn border-white text-white hover:bg-white hover:text-forest">
                Partner with us
              </Link>
            </div>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {PILLARS.map((p) => (
              <div key={p.title} className="border-t border-white/20 pt-6">
                <span className="mb-4 block h-1 w-10 rounded bg-sun" />
                <h3 className="mb-2 text-xl text-white">{p.title}</h3>
                <p>{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="container-x">
          <SectionHead eyebrow="Kind words" title="What our customers and partners say" center />
          <Testimonials limit={3} />
        </div>
      </section>

      {/* Wholesale CTA */}
      <section className="pb-14 sm:pb-20">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,var(--color-harvest),#F08A1C)] p-8 text-white sm:p-14">
            <div className="absolute -top-20 -right-20 size-72 rounded-full bg-sun-200/35" aria-hidden />
            <div className="relative">
              <h2 className="mb-3 max-w-[20ch] text-3xl text-white sm:text-4xl">Stock HaRa Foods in your shop, school, hotel or clinic</h2>
              <p className="mb-7 max-w-[52ch] text-[#FFF1E3]">
                We supply retailers, supermarkets, restaurants, hotels, schools, healthcare facilities and distributors. Tell us what you need and we&rsquo;ll send wholesale prices.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/wholesale" className="btn bg-forest text-white hover:bg-[#0B2A11]">
                  Request wholesale prices
                </Link>
                <Link href="/contact" className="btn border-white text-white hover:bg-white hover:text-harvest-600">
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* News */}
      {posts.length > 0 && (
        <section className="section bg-white">
          <div className="container-x">
            <SectionHead eyebrow="News & stories" title="From our blog" />
            <div className="grid gap-6 md:grid-cols-3">
              {posts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Instagram */}
      {settings.instagram && (
        <section className="bg-white pb-16">
          <div className="container-x">
            <a
              href={settings.instagram}
              target="_blank"
              rel="noopener"
              className="flex flex-wrap items-center gap-5 rounded-[18px] bg-[linear-gradient(115deg,#833AB4,#E1306C_50%,#F77737)] px-7 py-6 text-white shadow-[var(--shadow-card)] transition hover:-translate-y-0.5"
            >
              <InstagramIcon width={44} height={44} />
              <span className="flex-[1_1_260px]">
                <strong className="block text-xl">@harafoods_ltd</strong>
                See our latest products, behind-the-scenes and community stories on Instagram.
              </span>
              <span className="rounded-full bg-white px-5 py-2.5 font-bold text-[#C13584]">Follow us ↗</span>
            </a>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness(settings)).replace(/</g, "\\u003c") }} />
    </>
  );
}

function localBusiness(s: Awaited<ReturnType<typeof getSettings>>) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    name: "HaRa Foods Ltd",
    slogan: "Naturally Solar Dried Goodness",
    url: site,
    logo: `${site}/brand/logo-480.webp`,
    email: s.email || undefined,
    telephone: s.phone || undefined,
    address: { "@type": "PostalAddress", streetAddress: s.address, addressLocality: "Bole", addressRegion: "Savannah Region", addressCountry: "GH" },
    sameAs: [s.instagram, s.linkedin, s.facebook, s.tiktok].filter(Boolean),
  };
}
