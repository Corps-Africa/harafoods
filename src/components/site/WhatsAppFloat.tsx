import { getSettings, whatsappUrl } from "@/lib/settings";
import { WhatsAppIcon } from "./icons";

export async function WhatsAppFloat() {
  const { whatsapp } = await getSettings();
  if (!whatsapp) return null;
  return (
    <a
      href={whatsappUrl(whatsapp)}
      target="_blank"
      rel="noopener"
      aria-label="Chat with HaRa Foods on WhatsApp"
      className="fixed right-4 bottom-4 z-40 inline-flex h-14 items-center gap-2.5 rounded-full bg-[#25D366] px-4 font-bold text-white shadow-[0_10px_30px_rgb(18_140_74/0.4)] transition hover:-translate-y-0.5 max-sm:w-14 max-sm:justify-center max-sm:px-0"
    >
      <WhatsAppIcon width={28} height={28} />
      <span className="max-sm:hidden">Chat with us</span>
    </a>
  );
}
