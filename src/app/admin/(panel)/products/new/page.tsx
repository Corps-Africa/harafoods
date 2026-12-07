import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await db.query.categories.findMany({ orderBy: [asc(schema.categories.sortOrder)] });
  return (
    <>
      <AdminHeader title="Add a product" back={{ href: "/admin/products", label: "Products" }}>
        Fill in the details and save — you can add photos on the next screen.
      </AdminHeader>
      <ProductForm categories={categories} />
    </>
  );
}
