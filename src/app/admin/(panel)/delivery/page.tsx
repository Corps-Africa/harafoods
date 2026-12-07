import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { GHANA_REGIONS } from "@/lib/ghana";
import { cedisInputValue } from "@/lib/money";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/AdminForm";
import { Checkbox, TextField } from "@/components/admin/fields";
import { RegionPicker } from "@/components/admin/RegionPicker";
import { ActionButton } from "@/components/admin/ConfirmButton";
import { deleteZone, saveZone } from "@/app/admin/_actions/content";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Delivery fees" };

type Z = typeof schema.deliveryZones.$inferSelect;

export default async function DeliveryPage() {
  await requireAdmin();
  const zones = await db.query.deliveryZones.findMany({ orderBy: [asc(schema.deliveryZones.sortOrder), asc(schema.deliveryZones.id)] });
  const covered = new Set(zones.filter((z) => z.active).flatMap((z) => z.regions));
  const missing = GHANA_REGIONS.filter((r) => !covered.has(r));
  return (
    <>
      <AdminHeader title="Delivery fees">
        Group Ghana’s regions into zones with one delivery fee each. Customers see the fee at checkout once they choose their region. Pickup and pay-on-delivery are set in Site settings.
      </AdminHeader>
      {missing.length > 0 && (
        <p className="mb-6 rounded-xl bg-sun-200/60 px-4 py-3 text-sm">
          <strong>Not delivered to:</strong> {missing.join(", ")}. Customers there can only choose pickup.
        </p>
      )}
      {zones.map((z) => (
        <Panel key={z.id} title={z.name}>
          <AdminForm
            action={saveZone.bind(null, z.id)}
            footer={
              <ActionButton action={deleteZone.bind(null, z.id)} confirm={`Delete the “${z.name}” zone?`}>
                Delete
              </ActionButton>
            }
          >
            <Fields z={z} />
          </AdminForm>
        </Panel>
      ))}
      <Panel title="Add a zone">
        <AdminForm action={saveZone.bind(null, null)} submitLabel="Add zone" resetOnSuccess>
          <Fields />
        </AdminForm>
      </Panel>
    </>
  );
}

function Fields({ z }: { z?: Z }) {
  return (
    <>
      <div className="grid gap-x-5 md:grid-cols-[2fr_1fr_2fr_1fr]">
        <TextField label="Zone name" name="name" defaultValue={z?.name} required placeholder="e.g. Northern Ghana" />
        <TextField label="Fee (GH₵)" name="fee" defaultValue={z ? cedisInputValue(z.fee) : ""} required />
        <TextField label="Typical delivery time" name="eta" defaultValue={z?.eta} placeholder="e.g. 2–4 working days" />
        <TextField label="Display order" name="sortOrder" type="number" defaultValue={z?.sortOrder ?? 0} />
      </div>
      <RegionPicker regions={[...GHANA_REGIONS]} selected={z?.regions ?? []} />
      <Checkbox name="active" label="Active" defaultChecked={z?.active ?? true} />
    </>
  );
}
