import type { SiteSettings } from "@/lib/settings";
import { FacebookIcon, InstagramIcon, LinkedInIcon, TikTokIcon } from "./icons";

export function SocialLinks({ settings, tone = "light" }: { settings: SiteSettings; tone?: "light" | "dark" }) {
  const links = [
    settings.instagram && { href: settings.instagram, label: "Instagram", Icon: InstagramIcon },
    settings.linkedin && { href: settings.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    settings.facebook && { href: settings.facebook, label: "Facebook", Icon: FacebookIcon },
    settings.tiktok && { href: settings.tiktok, label: "TikTok", Icon: TikTokIcon },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof InstagramIcon }[];
  if (!links.length) return null;
  return (
    <ul className="mt-5 flex flex-wrap gap-2.5">
      {links.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener"
            aria-label={`HaRa Foods on ${label}`}
            className={`grid size-10 place-items-center rounded-full transition hover:-translate-y-0.5 hover:bg-harvest hover:text-white ${tone === "dark" ? "bg-white/10 text-white" : "bg-sand text-forest"}`}
          >
            <Icon width={18} height={18} />
          </a>
        </li>
      ))}
    </ul>
  );
}
