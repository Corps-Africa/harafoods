import { getTestimonials } from "@/lib/catalog";
import { QuoteIcon } from "./icons";

export async function Testimonials({ limit = 3 }: { limit?: number }) {
  const items = await getTestimonials(limit);
  if (!items.length) return null;
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {items.map((t) => (
        <figure key={t.id} className="card flex flex-col p-7">
          <QuoteIcon width={36} height={36} className="mb-2 text-sun" />
          <blockquote className="mb-5 text-[1.05rem]">{t.quote}</blockquote>
          <figcaption className="mt-auto">
            <strong className="block text-forest">{t.name}</strong>
            {t.role && <small className="text-sm text-ink-soft">{t.role}</small>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
