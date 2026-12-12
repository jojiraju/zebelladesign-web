import type { Product } from "./types";

/** Homepage Best Sellers: only products the shop flagged or that have actually sold — flagged first, then most sold. */
export function pickBestSellers<T extends Pick<Product, "bestSeller" | "soldCount">>(products: T[], limit = 8): T[] {
  return products
    .filter((p) => p.bestSeller || (p.soldCount ?? 0) > 0)
    .sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller) || (b.soldCount ?? 0) - (a.soldCount ?? 0))
    .slice(0, limit);
}
