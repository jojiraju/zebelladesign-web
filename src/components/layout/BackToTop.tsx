"use client";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/**
 * Floating "back to top" button, fixed on the right. It appears once the page has been scrolled a little.
 * Uses href="#top" so Lenis's anchor handling (or the browser, without Lenis) scrolls to the very top.
 * Sits above the mobile bottom bar, which is shown below 1440px.
 */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <a href="#top" aria-label="Back to top" tabIndex={show ? 0 : -1} aria-hidden={!show}
      className={`fixed right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-espresso/90 text-ivory shadow-[0_14px_30px_-12px_rgba(35,26,29,.6)] ring-1 ring-ivory/15 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold bottom-[calc(6.5rem+env(safe-area-inset-bottom))] min-[1440px]:bottom-8 min-[1440px]:right-8 ${show ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}>
      <ArrowUp size={18} aria-hidden />
    </a>
  );
}
