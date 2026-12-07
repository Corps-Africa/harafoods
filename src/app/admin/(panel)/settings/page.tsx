import { requireAdmin } from "@/lib/auth";
import { readSettings } from "@/lib/settings";
import { paystackEnabled } from "@/lib/paystack";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/AdminForm";
import { Checkbox, TextArea, TextField } from "@/components/admin/fields";
import { saveSiteSettings as saveSiteSettingsAction } from "@/app/admin/_actions/content";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const s = await readSettings();
  return (
    <>
      <AdminHeader title="Site settings">Contact details, social links and checkout options shown across the website.</AdminHeader>
      <AdminForm action={saveSiteSettingsAction}>
        <Panel title="Contact details">
          <div className="grid gap-x-5 md:grid-cols-2">
            <TextField label="Phone (shown on the site)" name="phone" defaultValue={s.phone} placeholder="+233 24 123 4567" />
            <TextField
              label="WhatsApp number"
              name="whatsapp"
              defaultValue={s.whatsapp}
              placeholder="233241234567"
              hint="Country code + number, no spaces. Leave blank to hide all WhatsApp buttons."
            />
            <TextField label="Email" name="email" type="email" defaultValue={s.email} />
            <TextField label="Opening hours" name="hours" defaultValue={s.hours} placeholder="Mon–Sat, 8am–5pm" />
            <TextArea label="Address" name="address" defaultValue={s.address} rows={2} />
            <TextArea label="Map location" name="mapQuery" defaultValue={s.mapQuery} rows={2} hint="An address, place name or GPS coordinates (e.g. 9.0333,-2.4833) for the Contact page map." />
          </div>
        </Panel>
        <Panel title="Announcement bar">
          <TextField label="Message at the top of every page" name="announcement" defaultValue={s.announcement} hint="Leave blank to hide the bar." />
        </Panel>
        <Panel title="Social media">
          <div className="grid gap-x-5 md:grid-cols-2">
            <TextField label="Instagram" name="instagram" defaultValue={s.instagram} />
            <TextField label="LinkedIn" name="linkedin" defaultValue={s.linkedin} />
            <TextField label="Facebook" name="facebook" defaultValue={s.facebook} />
            <TextField label="TikTok" name="tiktok" defaultValue={s.tiktok} />
          </div>
        </Panel>
        <Panel title="Checkout">
          <p className="mb-4 text-sm text-ink-soft">
            Online payments (Mobile Money and card via Paystack): <strong className={paystackEnabled() ? "text-leaf" : "text-harvest-600"}>{paystackEnabled() ? "connected" : "not connected"}</strong>
            {!paystackEnabled() && " — add PAYSTACK_SECRET_KEY in Vercel to turn them on."}
          </p>
          <div className="grid gap-x-5 md:grid-cols-2">
            <div>
              <Checkbox name="pickupEnabled" label="Offer free pickup" defaultChecked={s.pickupEnabled} />
              <TextField label="Pickup option wording" name="pickupLabel" defaultValue={s.pickupLabel} />
            </div>
            <div>
              <Checkbox name="codEnabled" label="Offer pay on delivery" defaultChecked={s.codEnabled} />
              <TextField label="Pay on delivery wording" name="codLabel" defaultValue={s.codLabel} />
            </div>
          </div>
          <TextField
            label="Send new order & enquiry emails to"
            name="notifyEmails"
            defaultValue={s.notifyEmails}
            hint="Separate several addresses with commas. Needs RESEND_API_KEY to be set in Vercel."
          />
        </Panel>
      </AdminForm>
    </>
  );
}
