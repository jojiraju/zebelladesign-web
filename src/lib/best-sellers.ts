import type { Product } from "./types";

type Flags = Pick<Product, "bestSeller" | "soldCount" | "newArrival">;

/** Shop page views reached from the homepage "View All" buttons: ?show=best and ?show=new. */
export type ShopView = "best" | "new";

/** A best seller is a product the shop flagged, or one that has actually sold. */
export const isBestSeller = (p: Pick<Product, "bestSeller" | "soldCount">) => Boolean(p.bestSeller) || (p.soldCount ?? 0) > 0;

/** Flagged first, then most sold. */
export const byBestSelling = (a: Pick<Product, "bestSeller" | "soldCount">, b: Pick<Product, "bestSeller" | "soldCount">) =>
  Number(Boolean(b.bestSeller)) - Number(Boolean(a.bestSeller)) || (b.soldCount ?? 0) - (a.soldCount ?? 0);

export function matchesView(p: Flags, view: ShopView | undefined): boolean {
  if (view === "best") return isBestSeller(p);
  if (view === "new") return Boolean(p.newArrival);
  return true;
}

/** Homepage Best Sellers: only products the shop flagged or that have actually sold — flagged first, then most sold. */
export function pickBestSellers<T extends Pick<Product, "bestSeller" | "soldCount">>(products: T[], limit = 8): T[] {
  return products.filter(isBestSeller).sort(byBestSelling).slice(0, limit);
}
