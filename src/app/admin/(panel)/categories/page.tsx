import { asc, count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/AdminForm";
import { TextArea, TextField } from "@/components/admin/fields";
import { ActionButton } from "@/components/admin/ConfirmButton";
import { deleteCategory, saveCategory } from "@/app/admin/_actions/products";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await db
    .select({ c: schema.categories, n: count(schema.products.id) })
    .from(schema.categories)
    .leftJoin(schema.products, eq(schema.products.categoryId, schema.categories.id))
    .groupBy(schema.categories.id)
    .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));

  return (
    <>
      <AdminHeader title="Categories">Categories group products in the shop, e.g. “Dried fruits” or “Spices”.</AdminHeader>
      {categories.map(({ c, n }) => (
        <Panel key={c.id} title={`${c.name} · ${n} product${n === 1 ? "" : "s"}`}>
          <AdminForm
            action={saveCategory.bind(null, c.id)}
            footer={
              <ActionButton action={deleteCategory.bind(null, c.id)} confirm={`Delete the “${c.name}” category? Its products will stay, without a category.`}>
                Delete
              </ActionButton>
            }
          >
            <CategoryFields c={c} />
          </AdminForm>
        </Panel>
      ))}
      <Panel title="Add a category">
        <AdminForm action={saveCategory.bind(null, null)} submitLabel="Add category" resetOnSuccess>
          <CategoryFields />
        </AdminForm>
      </Panel>
    </>
  );
}

function CategoryFields({ c }: { c?: { name: string; slug: string; description: string; sortOrder: number } }) {
  return (
    <div className="grid gap-x-5 md:grid-cols-[2fr_2fr_1fr]">
      <TextField label="Name" name="name" defaultValue={c?.name} required />
      <TextField label="Web address (slug)" name="slug" defaultValue={c?.slug} hint={c ? undefined : "Leave blank to create from the name."} />
      <TextField label="Display order" name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} />
      <TextArea label="Description" name="description" defaultValue={c?.description} rows={2} className="md:col-span-3" />
    </div>
  );
}
