import { describe, expect, it } from "vitest";
import { pickBestSellers } from "./best-sellers";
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
