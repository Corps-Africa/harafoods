import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminHeader, Panel, formatDate } from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/AdminForm";
import { TextField } from "@/components/admin/fields";
import { ActionButton } from "@/components/admin/ConfirmButton";
import { addAdmin, changePassword, removeAdmin } from "@/app/admin/_actions/content";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Admin users" };

export default async function AccountPage({ searchParams }: PageProps<"/admin/account">) {
  const me = await requireAdmin();
  const { added } = await searchParams;
  const admins = await db.query.adminUsers.findMany({ orderBy: [asc(schema.adminUsers.createdAt)] });
  return (
    <>
      <AdminHeader title="Admin users">You’re signed in as {me.email}.</AdminHeader>
      {added && <p className="mb-6 rounded-xl bg-[#DDEFD9] px-4 py-3 font-semibold text-leaf">Admin added. Share the password with them privately.</p>}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Change your password">
          <AdminForm action={changePassword} submitLabel="Change password" resetOnSuccess>
            <TextField label="Current password" name="current" type="password" required />
            <TextField label="New password" name="password" type="password" required hint="At least 10 characters." />
            <TextField label="Repeat new password" name="confirm" type="password" required />
          </AdminForm>
        </Panel>
        <div>
          <Panel title="People who can sign in">
            <ul className="grid gap-3">
              {admins.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0">
                  <span>
                    <strong>{a.name || a.email}</strong>
                    <span className="block text-sm text-ink-soft">
                      {a.email} · added {formatDate(a.createdAt, false)}
                    </span>
                  </span>
                  {a.id === me.id ? (
                    <span className="text-sm text-ink-soft">You</span>
                  ) : (
                    <ActionButton action={removeAdmin.bind(null, a.id)} confirm={`Remove ${a.email}? They will no longer be able to sign in.`}>
                      Remove
                    </ActionButton>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Add an admin">
            <AdminForm action={addAdmin} submitLabel="Add admin">
              <TextField label="Name" name="name" />
              <TextField label="Email" name="email" type="email" required />
              <TextField label="Temporary password" name="password" type="password" required hint="At least 10 characters. Ask them to change it after signing in." />
            </AdminForm>
          </Panel>
        </div>
      </div>
    </>
  );
}
