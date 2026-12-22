"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Heart, Loader2, Minus, Plus, ShoppingBag, ShoppingCart, Truck, X } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { flySource, flyTo } from "@/lib/fly";
import { MAX_QTY_PER_LINE, availableUnits, needsColor, needsSize, resolveVariant, startingChoice } from "@/lib/commerce/catalog-rules";
import type { Product } from "@/lib/types";

/** Variant picker + quantity + Add to Bag / Buy Now. Used on the product page and in Quick View. */
export function ProductPurchase({ product, sizeGuide, deliveryNote, onAdded, hideWishlist = false, compact = false }: { product: Product; sizeGuide?: React.ReactNode; deliveryNote?: string; onAdded?: () => void; hideWishlist?: boolean; compact?: boolean }) {
  const cart = useCart();
  const wish = useWishlist();
  const toast = useToast();
  const router = useRouter();

  const sizes = useMemo(() => [...new Set(product.variants.map((v) => v.size).filter(Boolean))] as string[], [product]);
  const colors = useMemo(() => {
    const m = new Map<string, string | undefined>();
    product.variants.forEach((v) => v.color && m.set(v.color, v.colorHex));
    return [...m].map(([name, hex]) => ({ name, hex }));
  }, [product]);

  const [size, setSize] = useState<string | undefined>(() => startingChoice(sizes));
  const [color, setColor] = useState<string | undefined>(() => startingChoice(colors.map((c) => c.name)));
  const [wantQty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "adding" | "added">("idle");
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");

  const resolved = resolveVariant(product, { size, color });
  const variant = resolved.variant;
  const available = variant ? availableUnits(variant) : 0;
  const soldOutAll = product.variants.every((v) => availableUnits(v) <= 0);
  const soldOutSel = !soldOutAll && !!variant && available <= 0; // chosen colour/size is out of stock
  const unavailable = soldOutAll || soldOutSel;

  // Quantity is always clamped to what is available for the selected option.
  const maxQty = Math.max(1, Math.min(available || 1, MAX_QTY_PER_LINE));
  const qty = Math.min(wantQty, maxQty);

  const sizeAvailable = (s: string) => product.variants.some((v) => v.size === s && (!color || v.color === color) && availableUnits(v) > 0);
  const colorAvailable = (c: string) => product.variants.some((v) => v.color === c && (!size || v.size === size) && availableUnits(v) > 0);

  function validate(): boolean {
    if (resolved.error) { setError(resolved.error); return false; }
    if (!variant || available <= 0) { setError("This option is currently sold out."); return false; }
    setError(null);
    return true;
  }

  async function add(buyNow = false, from?: Element) {
    if (!validate() || !variant) return;
    setPhase("adding");
    cart.add({ productId: product.id, variantId: variant.id, quantity: qty });
    // fly from the photo if it is on screen, otherwise from the button you pressed (e.g. on phones, where the photo has scrolled away)
    if (!buyNow) flyTo("cart", flySource() ?? from, product.images[0]?.url);
    await new Promise((r) => setTimeout(r, 350)); // brief, deliberate feedback beat
    setPhase("added");
    toast(`${product.name} added to your bag`);
    onAdded?.();
    if (buyNow) router.push("/checkout"); else { setTimeout(() => cart.setOpen(true), 800); /* let the photo land in the bag first */ setTimeout(() => setPhase("idle"), 1800); }
  }

  const wished = wish.has(product.id);

  return (
    <div>
      {colors.length > 0 && (
        <fieldset className={compact ? "mt-5" : "mt-8"}>
          <legend className="label">Colour{color && <span className="ml-2 normal-case tracking-normal text-espresso">{color}</span>}</legend>
          <div className="flex flex-wrap gap-3">
            {colors.map((c) => (
              <button key={c.name} type="button" onClick={() => { setColor(c.name); setError(null); }} aria-pressed={color === c.name} aria-label={`${c.name}${colorAvailable(c.name) ? "" : " (sold out)"}`}
                className={`relative h-9 w-9 rounded-full border transition ${color === c.name ? "border-espresso ring-2 ring-gold ring-offset-2 ring-offset-ivory" : "border-line hover:border-taupe"} ${colorAvailable(c.name) ? "" : "opacity-70"}`}
                style={{ background: c.hex || "#d8cbb8" }}>
                {!colorAvailable(c.name) && <SoldOutCross />}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset className={compact ? "mt-4" : "mt-7"}>
          <legend className="label flex w-full items-center justify-between"><span>Size{size && <span className="ml-2 normal-case tracking-normal text-espresso">{size}</span>}</span>{sizeGuide}</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button key={s} type="button" onClick={() => { setSize(s); setError(null); }} aria-pressed={size === s} disabled={false}
                className={`relative min-h-11 min-w-14 rounded-full border px-5 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 active:scale-95 ${size === s ? "border-espresso bg-espresso text-white shadow-md" : "border-espresso/70 bg-white/60 hover:bg-blush hover:text-gold-deep"} ${sizeAvailable(s) ? "" : "!border-line text-taupe"}`}>
                {s}{!sizeAvailable(s) && <SoldOutCross />}<span className="sr-only">{sizeAvailable(s) ? "" : " (sold out)"}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className={`${compact ? "mt-5" : "mt-8"} flex flex-wrap items-center gap-5`}>
        <div className="inline-flex items-center rounded-full border border-espresso/30 bg-white/60" role="group" aria-label="Quantity">
          <button type="button" className="grid h-11 w-12 place-items-center rounded-full transition hover:bg-blush disabled:opacity-40" disabled={qty <= 1} onClick={() => setQty(qty - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
          <span className="w-10 text-center tabular-nums" aria-live="polite">{qty}</span>
          <button type="button" className="grid h-11 w-12 place-items-center rounded-full transition hover:bg-blush disabled:opacity-40" disabled={qty >= maxQty} onClick={() => setQty(qty + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
        </div>
        <p className={`inline-flex items-center gap-2 text-sm ${unavailable ? "rounded-full bg-red-50 px-3 py-1 font-medium text-danger" : "text-ok"}`} aria-live="polite">
          {unavailable ? "Out of stock" : (variant ? "In stock" : (needsSize(product) || needsColor(product)) ? "Select options" : "")}
        </p>
      </div>

      {soldOutSel && <p className="mt-3 text-sm text-taupe-deep">This colour and size is out of stock — try another option.</p>}
      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}

      <div className={`${compact ? "mt-4 gap-2" : "mt-8 gap-3"} flex flex-row items-stretch`}>
        <button type="button" className={`btn btn-ghost group !min-h-12 min-w-0 flex-1 !gap-2 ${compact ? "!px-3" : "!px-4"} !text-sm !normal-case !tracking-[0.08em]`} disabled={unavailable || phase === "adding"} onClick={(e) => add(false, e.currentTarget)}>
          {phase === "adding" ? <Loader2 size={16} className="animate-spin" /> : phase === "added" ? <><Check size={16} /> Added</> : unavailable ? <><X size={17} strokeWidth={1.8} className="shrink-0" aria-hidden /> Out of stock</> : <><ShoppingCart size={17} strokeWidth={1.8} className="shrink-0 transition-transform duration-300 group-hover:scale-110" /> Add to Cart</>}
        </button>
        <div className="contents">
          <button type="button" className={`btn btn-solid group !min-h-12 min-w-0 flex-1 !gap-2 ${compact ? "!px-3" : "!px-4"} !text-sm !normal-case !tracking-[0.08em]`} disabled={unavailable || phase === "adding"} onClick={() => add(true)}>{unavailable ? <X size={17} strokeWidth={1.8} className="shrink-0" aria-hidden /> : <ShoppingBag size={17} strokeWidth={1.8} className="shrink-0 transition-transform duration-300 group-hover:scale-110" />} Buy Now</button>
          {!hideWishlist && (
            <button type="button" onClick={(e) => { const added = wish.toggle(product.id); if (added) flyTo("wishlist", flySource() ?? e.currentTarget, product.images[0]?.url); toast(added ? "Saved to your wishlist" : "Removed from wishlist"); }} aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              className={`btn btn-ghost !min-h-12 shrink-0 !px-0 ${compact ? "w-12" : "w-14"}`}><Heart size={18} className={`transition-all duration-300 ${wished ? "scale-110 fill-gold-deep text-gold-deep" : ""}`} /></button>
          )}
        </div>
      </div>

      {deliveryNote !== undefined && (
        <div className="mt-8 border-t border-line pt-6">
          <p className="label flex items-center gap-2"><Truck size={14} /> Delivery</p>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setPinMsg(/^\d{6}$/.test(pin) ? (deliveryNote || "We deliver across India. Delivery time is confirmed at checkout.") : "Enter a valid 6-digit PIN code."); }}>
            <label htmlFor="pin" className="sr-only">PIN code</label>
            <input id="pin" inputMode="numeric" maxLength={6} className="field max-w-40" placeholder="PIN code" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
            <button className="btn btn-ghost px-5" type="submit">Check</button>
          </form>
          {pinMsg && <p className="mt-2 text-sm text-taupe-deep" role="status">{pinMsg}</p>}
        </div>
      )}
    </div>
  );
}

/** An X drawn over a sold-out size or colour option. */
function SoldOutCross() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
      {/* white halo first so the cross shows on dark colours too */}
      <path d="M18 18 82 82M82 18 18 82" stroke="#fff" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" fill="none" />
      <path d="M18 18 82 82M82 18 18 82" stroke="#3b2a2a" strokeWidth="1.75" strokeLinecap="round" vectorEffect="non-scaling-stroke" fill="none" />
    </svg>
  );
}
