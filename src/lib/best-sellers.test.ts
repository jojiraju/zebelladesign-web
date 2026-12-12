import { describe, expect, it } from "vitest";
import { pickBestSellers, showcasePhoto } from "./best-sellers";
import { product } from "@/test/fixtures";

describe("pickBestSellers", () => {
  it("leaves out products that are neither flagged nor sold", () => {
    const out = pickBestSellers([product({ id: "a" }), product({ id: "b", bestSeller: true }), product({ id: "c", soldCount: 2 }), product({ id: "d" })]);
    expect(out.map((p) => p.id)).toEqual(["b", "c"]);
  });

  it("puts flagged first, then most sold, and caps at 8", () => {
    const sold = Array.from({ length: 10 }, (_, i) => product({ id: `s${i}`, soldCount: i + 1 }));
    const out = pickBestSellers([...sold, product({ id: "flag", bestSeller: true })]);
    expect(out).toHaveLength(8);
    expect(out[0].id).toBe("flag");
    expect(out[1].id).toBe("s9");
  });

  it("returns nothing when no product qualifies, so the section hides", () => {
    expect(pickBestSellers([product({ id: "a" }), product({ id: "b" })])).toEqual([]);
  });
});

describe("shop page views", () => {
  it("best view keeps only flagged or sold products", async () => {
    const { matchesView } = await import("./best-sellers");
    const items = [product({ id: "a" }), product({ id: "b", bestSeller: true }), product({ id: "c", soldCount: 1 })];
    expect(items.filter((p) => matchesView(p, "best")).map((p) => p.id)).toEqual(["b", "c"]);
  });

  it("new view keeps only products marked New arrival", async () => {
    const { matchesView } = await import("./best-sellers");
    const items = [product({ id: "a" }), product({ id: "b", newArrival: true })];
    expect(items.filter((p) => matchesView(p, "new")).map((p) => p.id)).toEqual(["b"]);
  });

  it("no view keeps everything", async () => {
    const { matchesView } = await import("./best-sellers");
    expect(matchesView(product(), undefined)).toBe(true);
  });
});

describe("showcasePhoto", () => {
  const img = (url: string) => [{ url, alt: "" }];
  it("uses the top best seller's first photo", () => {
    const products = [
      { bestSeller: false, soldCount: 0, images: img("/a.jpg") },
      { bestSeller: false, soldCount: 3, images: img("/sold.jpg") },
      { bestSeller: true, soldCount: 0, images: img("/flag.jpg") },
    ];
    expect(showcasePhoto(products)).toBe("/flag.jpg");
  });
  it("falls back to the first product with a photo when nothing has sold", () => {
    expect(showcasePhoto([{ bestSeller: false, soldCount: 0, images: [] }, { bestSeller: false, soldCount: 0, images: img("/b.jpg") }])).toBe("/b.jpg");
  });
  it("skips best sellers without a photo and returns undefined when no product has one", () => {
    expect(showcasePhoto([{ bestSeller: true, soldCount: 0, images: [] }, { bestSeller: false, soldCount: 0, images: img("/c.jpg") }])).toBe("/c.jpg");
    expect(showcasePhoto([{ bestSeller: true, soldCount: 2, images: [] }])).toBeUndefined();
  });
});
