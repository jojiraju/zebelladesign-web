import { describe, expect, it } from "vitest";
import { getReelProducts } from "./reels";
import type { Product } from "./types";

const product = (slug: string, videoUrl?: string) => ({ id: slug, slug, videoUrl }) as unknown as Product;

describe("getReelProducts", () => {
  it("keeps only products with a CMS reel video, in catalogue order", () => {
    const out = getReelProducts([product("a"), product("b", "https://api/media/b.mp4"), product("c"), product("d", "https://api/media/d.mp4")]);
    expect(out.map((p) => p.slug)).toEqual(["b", "d"]);
  });

  it("leaves video URLs as the CMS set them", () => {
    expect(getReelProducts([product("b", "https://api/media/b.mp4")])[0].videoUrl).toBe("https://api/media/b.mp4");
  });

  it("is empty when no product has a reel, so the reel sections hide", () => {
    expect(getReelProducts([product("a"), product("b", "")])).toEqual([]);
  });
});

describe("pickPlayingReel", () => {
  it("plays the reel most in view", async () => {
    const { pickPlayingReel } = await import("./reels");
    expect(pickPlayingReel(new Map([["a", 0.4], ["b", 0.9], ["c", 0.6]]))).toBe("b");
  });

  it("plays nothing when no reel is visible enough", async () => {
    const { pickPlayingReel } = await import("./reels");
    expect(pickPlayingReel(new Map([["a", 0.2], ["b", 0]]))).toBeNull();
    expect(pickPlayingReel(new Map())).toBeNull();
  });

  it("keeps the current reel on a tie, so playback doesn't flicker", async () => {
    const { pickPlayingReel } = await import("./reels");
    expect(pickPlayingReel(new Map([["a", 1], ["b", 1]]), "b")).toBe("b");
  });
});
