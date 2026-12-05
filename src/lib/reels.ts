import type { Product } from "./types";

/**
 * Reel list for the home strip and /shop-from-reels. Reels come from the CMS only (each product's Reel video):
 *  1. Products with a reel video, in catalogue order.
 *  2. Everything else as photo reels (so the section is never empty).
 */
export function getReelProducts(products: Product[]): Product[] {
  return [...products.filter((p) => p.videoUrl), ...products.filter((p) => !p.videoUrl)];
}
