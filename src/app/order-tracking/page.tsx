import type { Metadata } from "next";
import Image from "next/image";
import { Mail, PackageCheck, Truck } from "lucide-react";
import { ART } from "@/lib/art";
import { TrackForm } from "@/components/pages/Forms";
import { ListingHeader } from "@/components/shop/Listing";

export const metadata: Metadata = { title: "Track your order", robots: { index: false } };

const HOW = [
  { Icon: Mail, title: "Order confirmed", text: "Your order ID arrives by email right after checkout." },
  { Icon: PackageCheck, title: "Packed with care", text: "Each piece is checked and packed in our studio." },
  { Icon: Truck, title: "On its way", text: "We email your courier tracking number once it ships." },
];

function Art() {
  return (
    <div className="space-y-5">
      <Image src={ART.track} alt="" width={1200} height={800} className="hidden h-auto w-full rounded-3xl lg:block" priority />
      <ul className="grid gap-3 sm:grid-cols-3">
        {HOW.map(({ Icon, title, text }) => (
          <li key={title} className="rounded-2xl border border-line bg-white/70 p-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-blush text-gold-deep"><Icon size={17} strokeWidth={1.7} aria-hidden /></span>
            <p className="mt-3 text-sm font-semibold">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-taupe-deep">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Page() {
  return (
    <div className="container-x py-12 sm:py-20">
      <ListingHeader eyebrow="Order status" title="Track your order" description="Enter your order ID and the email address you used at checkout to see where your order is." />
      <div className="mt-10 sm:mt-12"><TrackForm art={<Art />} /></div>
    </div>
  );
}
