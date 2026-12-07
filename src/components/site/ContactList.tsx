import type { SiteSettings } from "@/lib/settings";
import { whatsappUrl } from "@/lib/settings";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";

export function ContactList({ settings, tone = "light" }: { settings: SiteSettings; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  const rows = [
    settings.phone && { icon: PhoneIcon, label: "Call us", body: <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}>{settings.phone}</a> },
    settings.whatsapp && {
      icon: WhatsAppIcon,
      label: "WhatsApp",
      body: (
        <a href={whatsappUrl(settings.whatsapp)} target="_blank" rel="noopener">
          Chat with us
        </a>
      ),
    },
    settings.email && { icon: MailIcon, label: "Email", body: <a href={`mailto:${settings.email}`}>{settings.email}</a> },
    settings.address && { icon: PinIcon, label: "Visit", body: <span className="whitespace-pre-line">{settings.address}</span> },
    settings.hours && { icon: ClockIcon, label: "Hours", body: <span className="whitespace-pre-line">{settings.hours}</span> },
  ].filter(Boolean) as { icon: typeof PhoneIcon; label: string; body: React.ReactNode }[];

  return (
    <ul className="grid gap-4">
      {rows.map(({ icon: Icon, label, body }) => (
        <li key={label} className="flex items-start gap-3.5">
          <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${dark ? "bg-white/10 text-sun" : "bg-leaf/10 text-leaf"}`}>
            <Icon />
          </span>
          <span className={dark ? "[&_a]:text-white [&_a:hover]:text-sun" : "[&_a]:font-semibold [&_a]:text-leaf"}>
            <strong className={`block text-xs tracking-[0.08em] uppercase ${dark ? "text-[#9FBE99]" : "text-ink-soft"}`}>{label}</strong>
            {body}
          </span>
        </li>
      ))}
    </ul>
  );
}
