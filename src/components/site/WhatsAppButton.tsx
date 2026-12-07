import { getSettings, whatsappUrl } from "@/lib/settings";
import { WhatsAppIcon } from "./icons";

export async function WhatsAppButton({ label = "Chat on WhatsApp", message }: { label?: string; message?: string }) {
  const settings = await getSettings();
  if (!settings.whatsapp) return null;
  return (
    <a href={whatsappUrl(settings.whatsapp, message)} className="btn-whatsapp not-prose !no-underline" target="_blank" rel="noopener">
      <WhatsAppIcon className="size-5" /> {label}
    </a>
  );
}
