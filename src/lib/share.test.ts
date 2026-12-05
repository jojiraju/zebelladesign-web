import { describe, expect, it } from "vitest";
import { whatsappShareUrl } from "./share";

describe("whatsappShareUrl", () => {
  it("builds a wa.me link with the name, price and product URL", () => {
    const href = whatsappShareUrl({ name: "Rose Anarkali", price: "₹5,299", url: "https://zebelladesigns.com/products/rose-anarkali" });
    expect(href.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(href.split("text=")[1])).toBe("Take a look at Rose Anarkali (₹5,299) from Ze Bella:\nhttps://zebelladesigns.com/products/rose-anarkali");
  });

  it("encodes characters that would break the link", () => {
    const href = whatsappShareUrl({ name: "Gown & Dupatta #2", url: "https://x.test/p?a=1&b=2" });
    expect(href).not.toMatch(/[ #]/);
    expect(href.split("text=")[1]).not.toContain("&");
  });
});
