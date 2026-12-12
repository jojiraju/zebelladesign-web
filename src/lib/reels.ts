import type { Product } from "./types";

/**
 * Reel list for the home strip, the "Watch reels" banner and /shop-from-reels: only products with a Reel video
 * uploaded in the CMS, in catalogue order. Empty when nothing is uploaded, so those places stay hidden.
 */
export function getReelProducts(products: Product[]): Product[] {
  return products.filter((p) => p.videoUrl);
}

