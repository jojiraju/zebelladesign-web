import { describe, expect, it } from "vitest";
import { getReelProducts } from "./reels";
import type { Product } from "./types";

const product = (slug: string, videoUrl?: string) => ({ id: slug, slug, videoUrl }) as unknown as Product;

describe("getReelProducts", () => {
  it("puts products with a CMS reel first, keeping catalogue order, then photo reels", () => {
    const out = getReelProducts([product("a"), product("b", "https://api/media/b.mp4"), product("c"), product("d", "https://api/media/d.mp4")]);
    expect(out.map((p) => p.slug)).toEqual(["b", "d", "a", "c"]);
  });

  it("leaves video URLs as the CMS set them", () => {
    const out = getReelProducts([product("a"), product("b", "https://api/media/b.mp4")]);
    expect(out.map((p) => p.videoUrl)).toEqual(["https://api/media/b.mp4", undefined]);
  });

  it("is all photo reels when no product has a video", () => {
    expect(getReelProducts([product("a"), product("b")]).every((p) => !p.videoUrl)).toBe(true);
  });
});
