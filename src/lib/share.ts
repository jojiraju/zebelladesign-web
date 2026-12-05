/**
 * WhatsApp share link for a product: opens WhatsApp (app on phones, WhatsApp Web on desktop) with a ready message
 * and the product link, letting the shopper pick who to send it to.
 */
export function whatsappShareUrl({ name, price, url }: { name: string; price?: string; url: string }): string {
  const text = `Take a look at ${name}${price ? ` (${price})` : ""} from Ze Bella:\n${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
