import type { Product } from "./types";

/**
 * Reel list for the home strip, the "Watch reels" banner and /shop-from-reels: only products with a Reel video
 * uploaded in the CMS, in catalogue order. Empty when nothing is uploaded, so those places stay hidden.
 */
export function getReelProducts(products: Product[]): Product[] {
  return products.filter((p) => p.videoUrl);
}

/** Below this share of a card on screen, its preview doesn't play. */
export const MIN_VISIBLE = 0.35;

/** Phones and tablets play one reel preview at a time: the one most in view (the current one wins a tie). */
export function pickPlayingReel(visible: Map<string, number>, current: string | null = null, min = MIN_VISIBLE): string | null {
  let best: string | null = null;
  let bestRatio = -1;
  for (const [id, ratio] of visible) {
    if (ratio < min) continue;
    if (ratio > bestRatio || (ratio === bestRatio && id === current)) { best = id; bestRatio = ratio; }
  }
  return best;
}
