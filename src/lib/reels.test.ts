import { promises as fs } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getReelProducts } from "./reels";
import type { Product } from "./types";

const product = (slug: string, videoUrl?: string) => ({ id: slug, slug, videoUrl }) as unknown as Product;
const withFiles = (files: string[]) => vi.spyOn(fs, "readdir").mockResolvedValue(files as never);

afterEach(() => vi.restoreAllMocks());

describe("getReelProducts", () => {
  it("plays a file named after a product slug on that product", async () => {
    withFiles(["b.mp4"]);
    const out = await getReelProducts([product("a"), product("b")]);
    expect(out.map((p) => [p.slug, p.videoUrl])).toEqual([["b", "/reels/b.mp4"], ["a", undefined]]);
  });

  it("never gives a stock file to a product that has its own video", async () => {
    withFiles(["video-one.mp4", "video-two.mp4"]);
    const out = await getReelProducts([product("own", "https://api/media/own.mp4"), product("a"), product("b"), product("c")]);
    expect(out.map((p) => [p.slug, p.videoUrl])).toEqual([
      ["a", "/reels/video-one.mp4"],
      ["b", "/reels/video-two.mp4"],
      ["own", "https://api/media/own.mp4"],
      ["c", undefined],
    ]);
  });

  it("still uses a slug-matched file over the product's own video", async () => {
    withFiles(["own.mp4"]);
    const out = await getReelProducts([product("own", "https://api/media/own.mp4")]);
    expect(out[0].videoUrl).toBe("/reels/own.mp4");
  });
});
