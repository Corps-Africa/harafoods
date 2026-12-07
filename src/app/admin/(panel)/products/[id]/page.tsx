import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";
import { AdminForm } from "@/components/admin/AdminForm";
import { FileField } from "@/components/admin/fields";
import { ActionButton } from "@/components/admin/ConfirmButton";
import { ImageAlt } from "@/components/admin/ImageAlt";
import { deleteProduct, deleteProductImage, moveProductImage, saveImageAlt, uploadProductImages } from "@/app/admin/_actions/products";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const { created } = await searchParams;
  const [product, categories] = await Promise.all([
    Number.isInteger(id)
      ? db.query.products.findFirst({
          where: eq(schema.products.id, id),
          with: {
            variants: { orderBy: [asc(schema.productVariants.sortOrder), asc(schema.productVariants.id)] },
            images: { orderBy: [asc(schema.productImages.sortOrder), asc(schema.productImages.id)] },
          },
        })
      : undefined,
    db.query.categories.findMany({ orderBy: [asc(schema.categories.sortOrder)] }),
  ]);
  if (!product) notFound();

  return (
    <>
      <AdminHeader
        title={product.name}
        back={{ href: "/admin/products", label: "Products" }}
        actions={
          <Link href={`/products/${product.slug}`} target="_blank" className="btn-ghost btn-sm">
            View on website ↗
          </Link>
        }
      />
      {created && <p className="mb-6 rounded-xl bg-[#DDEFD9] px-4 py-3 font-semibold text-leaf">Product created. Now add some photos below.</p>}

      <Panel title="Photos">
        {product.images.length ? (
          <ul className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {product.images.map((img, i) => (
              <li key={img.id} className="rounded-xl border border-line p-2">
                <div className="relative mb-2 aspect-square overflow-hidden rounded-lg bg-sand">
                  <Image src={img.url} alt={img.alt} fill sizes="(min-width: 1280px) 240px, 50vw" className="object-cover" />
                  {i === 0 && <span className="absolute top-2 left-2 rounded-full bg-forest px-2 py-0.5 text-xs font-bold text-white">Main photo</span>}
                </div>
                <ImageAlt initial={img.alt} save={saveImageAlt.bind(null, img.id)} />
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                  {i > 0 && (
                    <ActionButton action={moveProductImage.bind(null, img.id, "first")} className="font-semibold text-leaf hover:underline">
                      Make main
                    </ActionButton>
                  )}
                  {i > 0 && (
                    <ActionButton action={moveProductImage.bind(null, img.id, -1)} className="hover:underline">
                      ← Earlier
                    </ActionButton>
                  )}
                  {i < product.images.length - 1 && (
                    <ActionButton action={moveProductImage.bind(null, img.id, 1)} className="hover:underline">
                      Later →
                    </ActionButton>
                  )}
                  <span className="ml-auto">
                    <ActionButton action={deleteProductImage.bind(null, img.id)} confirm="Delete this photo?">
                      Delete
                    </ActionButton>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-4 text-ink-soft">No photos yet — the website shows a placeholder illustration until you add one.</p>
        )}
        <AdminForm action={uploadProductImages.bind(null, product.id)} submitLabel="Upload photos" resetOnSuccess>
          <FileField name="photos" label="Add photos" multiple hint="You can pick several at once. Square photos on a plain background look best." />
        </AdminForm>
      </Panel>

      <ProductForm product={product} categories={categories} />

      <Panel title="Delete product" className="border border-[#F5C3A8]">
        <p className="mb-3 text-ink-soft">Deleting removes the product and its photos. Past orders keep their details. To hide it temporarily, untick “On sale” instead.</p>
        <ActionButton action={deleteProduct.bind(null, product.id)} confirm={`Delete “${product.name}” permanently?`} className="btn btn-sm border-harvest-600 text-harvest-600 hover:bg-harvest-600 hover:text-white">
          Delete product
        </ActionButton>
      </Panel>
    </>
  );
}
