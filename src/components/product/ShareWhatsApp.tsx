import { MessageCircle, Phone } from "lucide-react";
import { whatsappShareUrl } from "@/lib/share";

/** "Share on WhatsApp" button for the product page: opens WhatsApp with the product name, price and link. */
export function ShareWhatsApp({ name, price, url, className = "" }: { name: string; price?: string; url: string; className?: string }) {
  return (
    <a href={whatsappShareUrl({ name, price, url })} target="_blank" rel="noopener noreferrer" aria-label={`Share ${name} on WhatsApp`}
      className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-[#25D366]/60 bg-[#25D366]/[0.07] px-6 text-sm font-medium uppercase tracking-[0.16em] text-[#128C4A] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#25D366] hover:bg-[#25D366]/15 hover:shadow-[0_10px_24px_-14px_rgba(18,140,74,.6)] active:scale-[0.98] ${className}`}>
      <span className="relative grid h-6 w-6 place-items-center transition-transform duration-300 group-hover:scale-110" aria-hidden>
        <MessageCircle size={24} strokeWidth={1.7} />
        <Phone size={10} strokeWidth={2.4} className="absolute" />
      </span>
      Share on WhatsApp
    </a>
  );
}
