import Image from "next/image";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatCedis } from "@/lib/money";
import { AdminHeader, Empty, Panel, table } from "@/components/admin/ui";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  await requireAdmin();
  const products = await db.query.products.findMany({
    with: { category: true, variants: { orderBy: [asc(schema.productVariants.sortOrder)] }, images: { orderBy: [asc(schema.productImages.sortOrder)], limit: 1 } },
    orderBy: [asc(schema.products.sortOrder), asc(schema.products.name)],
  });
  return (
    <>
      <AdminHeader title="Products" actions={<Link href="/admin/products/new" className="btn-primary btn-sm">+ Add product</Link>}>
        Click a product to change its details, prices, stock or photos.
      </AdminHeader>
      <Panel>
        {products.length ? (
          <div className="overflow-x-auto">
            <table className={table}>
              <thead>
                <tr>
                  <th className="w-16">Photo</th>
                  <th>Product</th>
                  <th>Sizes & prices</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="relative size-12 overflow-hidden rounded-lg bg-sand">
                        {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="48px" className="object-cover" />}
                      </div>
                    </td>
                    <td>
                      <Link href={`/admin/products/${p.id}`} className="font-bold text-leaf hover:underline">
                        {p.name}
                      </Link>
                      <div className="text-xs text-ink-soft">{p.category?.name ?? "No category"}</div>
                    </td>
                    <td className="text-sm">
                      {p.variants.map((v) => (
                        <div key={v.id} className="whitespace-nowrap">
                          {v.label}: {formatCedis(v.price)}
                        </div>
                      ))}
                    </td>
                    <td className="text-sm">
                      {p.variants.map((v) => (
                        <div key={v.id} className={v.stock === 0 ? "font-bold text-harvest-600" : ""}>
                          {v.stock === null ? "—" : v.stock === 0 ? "Sold out" : v.stock}
                        </div>
                      ))}
                    </td>
                    <td className="text-sm">
                      {p.active ? <span className="font-semibold text-leaf">On sale</span> : <span className="text-ink-soft">Hidden</span>}
                      {p.featured && <div className="text-xs text-harvest-600">★ Featured</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No products yet.</Empty>
        )}
      </Panel>
    </>
  );
}
