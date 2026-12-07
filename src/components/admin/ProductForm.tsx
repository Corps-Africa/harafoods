import { AdminForm } from "./AdminForm";
import { Checkbox, Select, TextArea, TextField } from "./fields";
import { VariantsEditor } from "./VariantsEditor";
import { Panel } from "./ui";
import { saveProduct } from "@/app/admin/_actions/products";
import { cedisInputValue } from "@/lib/money";

type Product = {
  id: number;
  name: string;
  slug: string;
  categoryId: number | null;
  shortDescription: string;
  description: string;
  ingredients: string;
  usage: string;
  storage: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  variants: { id: number; label: string; price: number; stock: number | null; sku: string }[];
};

export function ProductForm({ product, categories }: { product?: Product; categories: { id: number; name: string }[] }) {
  const p = product;
  return (
    <AdminForm action={saveProduct.bind(null, p?.id ?? null)} submitLabel={p ? "Save product" : "Create product"}>
      <Panel title="Basics">
        <div className="grid gap-x-5 md:grid-cols-2">
          <TextField label="Product name" name="name" defaultValue={p?.name} required className="md:col-span-2" />
          <Select
            label="Category"
            name="categoryId"
            defaultValue={String(p?.categoryId ?? "")}
            options={[{ value: "", label: "— No category —" }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))]}
          />
          <TextField label="Web address (slug)" name="slug" defaultValue={p?.slug} hint="Leave blank to create one from the name." />
          <TextArea label="Short description" name="shortDescription" defaultValue={p?.shortDescription} rows={2} className="md:col-span-2" hint="One or two sentences shown on product cards." />
        </div>
      </Panel>
      <Panel title="Sizes, prices & stock">
        <VariantsEditor
          initial={(p?.variants ?? []).map((v) => ({ id: v.id, label: v.label, price: cedisInputValue(v.price), stock: v.stock === null ? "" : String(v.stock), sku: v.sku }))}
        />
      </Panel>
      <Panel title="Details">
        <p className="hint mb-4 -mt-2">
          Tips: leave a blank line between paragraphs. Start a line with “- ” for a bullet point, or wrap words in **double stars** for bold.
        </p>
        <TextArea label="About this product" name="description" defaultValue={p?.description} rows={6} />
        <div className="grid gap-x-5 md:grid-cols-2">
          <TextArea label="How to use" name="usage" defaultValue={p?.usage} />
          <TextArea label="Ingredients" name="ingredients" defaultValue={p?.ingredients} />
          <TextArea label="Storage" name="storage" defaultValue={p?.storage} />
        </div>
      </Panel>
      <Panel title="Visibility">
        <Checkbox name="active" label="On sale" hint="Untick to hide this product from the website." defaultChecked={p?.active ?? true} />
        <Checkbox name="featured" label="Featured on the home page" defaultChecked={p?.featured} />
        <TextField label="Display order" name="sortOrder" type="number" defaultValue={p?.sortOrder ?? 0} hint="Lower numbers appear first." className="max-w-40" />
      </Panel>
    </AdminForm>
  );
}
