import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminHeader, Empty, Panel, formatDate, table } from "@/components/admin/ui";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  await requireAdmin();
  const rows = await db.query.enquiries.findMany({ orderBy: [desc(schema.enquiries.createdAt)], limit: 300 });
  return (
    <>
      <AdminHeader title="Enquiries">Messages from the Contact and Wholesale forms. New ones are also emailed to the addresses in Site settings.</AdminHeader>
      <Panel>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className={table}>
              <thead>
                <tr>
                  <th>From</th>
                  <th>Type</th>
                  <th>Message</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => {
                  const msg = Object.entries(e.fields).find(([k]) => /message|tell us/i.test(k))?.[1] ?? "";
                  return (
                    <tr key={e.id} className={e.read ? "" : "bg-sun-200/30"}>
                      <td>
                        <Link href={`/admin/enquiries/${e.id}`} className={`text-leaf hover:underline ${e.read ? "" : "font-bold"}`}>
                          {e.name}
                        </Link>
                        <div className="text-xs text-ink-soft">{e.email}</div>
                      </td>
                      <td className="text-sm capitalize">{e.type}</td>
                      <td className="max-w-md truncate text-sm text-ink-soft">{msg}</td>
                      <td className="text-sm whitespace-nowrap">{formatDate(e.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No enquiries yet.</Empty>
        )}
      </Panel>
    </>
  );
}
