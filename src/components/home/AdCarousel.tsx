"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Advertisement } from "@/lib/content";

const AUTOPLAY_MS = 6000;

/** A banner picture shown whole (never cropped, so text painted into it stays readable) over a soft blurred copy of itself. */
function Picture({ src, alt, sizes, priority, className = "" }: { src: string; alt: string; sizes: string; priority: boolean; className?: string }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <Image src={src} alt="" aria-hidden fill sizes="25vw" className="scale-125 object-cover blur-2xl" />
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-contain" />
    </div>
  );
}

/**
 * Homepage advertisement carousel, fed by CMS → Advertisements (published and inside their dates, in CMS order).
 * Desktop image on wide screens, mobile image on phones (falls back to the other when only one is uploaded).
 * Native scroll-snap swipe, dots and a gentle autoplay that pauses on hover. Hidden when there are no banners.
 */
export function AdCarousel({ ads }: { ads: Advertisement[] }) {
  const items = ads.filter((b) => b.desktopImage || b.mobileImage);
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  const goTo = useCallback((i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: ((i % n) + n) % n * el.clientWidth, behavior: "smooth" });
  }, [n]);

  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  useEffect(() => {
    if (n < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => { if (!document.hidden) goTo(index + 1); }, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [index, paused, n, goTo]);

  if (!n) return null;
  // Phones get a portrait frame only when every banner has its own mobile image; otherwise the wide desktop shape.
  const phoneFrame = items.every((b) => b.mobileImage) ? "aspect-[4/5]" : "aspect-[3/1]";

  return (
    <section className="container-x mt-16 sm:mt-24" aria-roledescription="carousel" aria-label="Offers and featured edits"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className={`relative overflow-hidden rounded-[1.5rem] bg-cream shadow-[0_30px_60px_-40px_rgba(143,74,91,.7)] ring-1 ring-black/5 sm:rounded-[2rem] ${phoneFrame} sm:aspect-[3/1]`}>
        <ul ref={track} onScroll={onScroll} className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((b, i) => {
            const desktop = b.desktopImage || b.mobileImage!;
            const mobile = b.mobileImage || b.desktopImage!;
            const alt = b.title;
            const body = <>
              <Picture src={mobile} alt={alt} sizes="100vw" priority={i === 0} className="sm:hidden" />
              <Picture src={desktop} alt={alt} sizes="(min-width:1536px) 88rem, 100vw" priority={i === 0} className="hidden sm:block" />
            </>;
            return (
              <li key={b.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`} className="relative h-full w-full shrink-0 snap-center [scroll-snap-stop:always]">
                {b.href
                  ? <Link href={b.href} className="absolute inset-0 block overflow-hidden" aria-label={b.title}>{body}</Link>
                  : <div className="absolute inset-0 overflow-hidden">{body}</div>}
              </li>
            );
          })}
        </ul>
      </div>
      {n > 1 && (
        <div className="mt-4 flex justify-center gap-2" role="group" aria-label="Choose an offer">
          {items.map((b, i) => (
            <button key={b.id} type="button" onClick={() => goTo(i)} aria-label={`Show offer ${i + 1}: ${b.title}`} aria-current={i === index}
              className={`h-2 cursor-pointer rounded-full transition-all duration-500 ${i === index ? "w-8 bg-gold-deep" : "w-2 bg-taupe/50 hover:bg-taupe"}`} />
          ))}
        </div>
      )}
    </section>
  );
}
