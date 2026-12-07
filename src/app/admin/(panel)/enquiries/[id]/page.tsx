import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { whatsappUrl } from "@/lib/settings";
import { AdminHeader, Panel, formatDate } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/ConfirmButton";
import { deleteEnquiry, setEnquiryRead } from "@/app/admin/_actions/orders";
import { MarkRead } from "@/components/admin/MarkRead";
import { ENQUIRY_FORMS } from "@/components/forms/definitions";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Enquiry" };

export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const e = Number.isInteger(id) ? await db.query.enquiries.findFirst({ where: eq(schema.enquiries.id, id) }) : undefined;
  if (!e) notFound();
  // Postgres jsonb doesn't keep key order, so show fields in the order of the form.
  const order = ENQUIRY_FORMS[e.type]?.fields.map((f) => f.label) ?? [];
  const fields = Object.entries(e.fields).sort(([a], [b]) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  const phone = e.phone.replace(/\D/g, "").replace(/^0(\d{9})$/, "233$1");

  return (
    <>
      {!e.read && <MarkRead action={setEnquiryRead.bind(null, e.id, true)} />}
      <AdminHeader title={e.name} back={{ href: "/admin/enquiries", label: "Enquiries" }}>
        {e.type === "wholesale" ? "Wholesale / partnership enquiry" : "Contact message"} · {formatDate(e.createdAt)}
      </AdminHeader>
      <Panel>
        <dl className="grid gap-4">
          {fields.map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm font-bold text-ink-soft">{k}</dt>
              <dd className="whitespace-pre-line">{v || "—"}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href={`mailto:${e.email}?subject=${encodeURIComponent("Re: your message to HaRa Foods")}`} className="btn-dark btn-sm">
            Reply by email
          </a>
          {phone && (
            <a href={whatsappUrl(phone, `Hello ${e.name.split(" ")[0]}, this is HaRa Foods replying to your message.`)} target="_blank" rel="noopener" className="btn-whatsapp btn-sm">
              WhatsApp
            </a>
          )}
          <span className="ml-auto">
            <ActionButton action={deleteEnquiry.bind(null, e.id)} confirm="Delete this enquiry?">
              Delete
            </ActionButton>
          </span>
        </div>
      </Panel>
    </>
  );
}
