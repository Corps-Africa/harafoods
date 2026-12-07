import Image from "next/image";
import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/AdminForm";
import { Checkbox, FileField, TextArea, TextField } from "@/components/admin/fields";
import { ActionButton } from "@/components/admin/ConfirmButton";
import { deleteTestimonial, saveTestimonial } from "@/app/admin/_actions/content";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Testimonials" };

type T = typeof schema.testimonials.$inferSelect;

export default async function TestimonialsPage() {
  await requireAdmin();
  const rows = await db.query.testimonials.findMany({ orderBy: [asc(schema.testimonials.sortOrder), asc(schema.testimonials.id)] });
  return (
    <>
      <AdminHeader title="Testimonials">Quotes from customers, farmers and partners, shown on the home and impact pages.</AdminHeader>
      {rows.map((t) => (
        <Panel key={t.id} title={t.name}>
          <AdminForm
            action={saveTestimonial.bind(null, t.id)}
            footer={
              <ActionButton action={deleteTestimonial.bind(null, t.id)} confirm="Delete this testimonial?">
                Delete
              </ActionButton>
            }
          >
            <Fields t={t} />
          </AdminForm>
        </Panel>
      ))}
      <Panel title="Add a testimonial">
        <AdminForm action={saveTestimonial.bind(null, null)} submitLabel="Add testimonial" resetOnSuccess>
          <Fields />
        </AdminForm>
      </Panel>
    </>
  );
}

function Fields({ t }: { t?: T }) {
  return (
    <>
      <div className="grid gap-x-5 md:grid-cols-[2fr_2fr_1fr]">
        <TextField label="Name" name="name" defaultValue={t?.name} required />
        <TextField label="Role or place" name="role" defaultValue={t?.role} placeholder="e.g. Farmer, Bole" />
        <TextField label="Display order" name="sortOrder" type="number" defaultValue={t?.sortOrder ?? 0} />
      </div>
      <TextArea label="Quote" name="quote" defaultValue={t?.quote} rows={3} required />
      <div className="flex flex-wrap items-end gap-5">
        {t?.photoUrl && (
          <div className="mb-4 flex items-center gap-3">
            <Image src={t.photoUrl} alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
            <Checkbox name="removePhoto" label="Remove photo" />
          </div>
        )}
        <div className="min-w-64 flex-1">
          <FileField name="photo" label="Photo (optional)" hint="A small portrait works best." />
        </div>
      </div>
      <Checkbox name="published" label="Show on the website" defaultChecked={t?.published ?? true} />
    </>
  );
}
