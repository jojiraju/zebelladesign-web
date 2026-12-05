import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReelsGrid } from "@/components/home/ShopReels";
import { getReelProducts } from "@/lib/reels";
import { getCategories, getPublishedProducts, getSettings, toPublicProduct } from "@/lib/server/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Shop From Reels", alternates: { canonical: "/shop-from-reels" } };

export default async function ShopFromReelsPage() {
  const [products, settings, categories] = await Promise.all([getPublishedProducts(), getSettings(), getCategories()]);
  // Only products with a reel uploaded in the CMS; no page at all until there is one.
  const ordered = getReelProducts(products).map(toPublicProduct);
  if (!ordered.length) notFound();
  return <ReelsGrid products={ordered} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} instagram={settings.social.instagram} />;
}
