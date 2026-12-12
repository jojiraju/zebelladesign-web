import type { Metadata } from "next";
import { Listing, ListingHeader } from "@/components/shop/Listing";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop the full Zebella Designs collection of premium women's ethnic and contemporary wear.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const show = Array.isArray(sp.show) ? sp.show[0] : sp.show;
  const title = show === "best" ? "Best sellers" : show === "new" ? "New arrivals" : "Shop all";
  const crumbs = show === "best" || show === "new" ? [{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: title }] : [{ label: "Home", href: "/" }, { label: "Shop" }];
  return <Listing sp={sp} base={{}} basePath="/shop" header={<ListingHeader eyebrow="The Edit" title={title} crumbs={crumbs} />} />;
}
