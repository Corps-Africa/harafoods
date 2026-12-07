import Link from "next/link";
import { getCategories } from "@/lib/catalog";

export async function CategoryChips({ active }: { active?: string }) {
  const categories = await getCategories();
  const chip = "inline-block rounded-full border-[1.5px] px-4 py-2 text-[0.95rem] font-medium transition";
  return (
    <nav aria-label="Product categories" className="mb-8">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Link href="/shop" aria-current={!active ? "page" : undefined} className={`${chip} ${!active ? "border-leaf bg-leaf text-white" : "border-line bg-white hover:border-leaf hover:text-leaf"}`}>
            All products
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.id}>
            <Link
              href={`/shop/${c.slug}`}
              aria-current={active === c.slug ? "page" : undefined}
              className={`${chip} ${active === c.slug ? "border-leaf bg-leaf text-white" : "border-line bg-white hover:border-leaf hover:text-leaf"}`}
            >
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
