"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Check, CircleAlert, ClipboardCheck, Clock, ExternalLink, Hash, House, Loader2, Mail, MessageSquare, Package, PackageSearch, Search, Send, Truck, User } from "lucide-react";
import { apiJson, friendlyError } from "@/lib/api/client";

type Status = { kind: "idle" | "loading" } | { kind: "ok" | "error"; text: string };

const TOPICS = ["Order help", "Product or sizing question", "Custom stitching", "Returns & exchanges", "Press & collaborations", "Something else"];

export function ContactForm() {
  const empty = { name: "", email: "", topic: TOPICS[0], message: "", company: "" };
  const [f, setF] = useState(empty);
  const [s, setS] = useState<Status>({ kind: "idle" });
  const [touched, setTouched] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const err = {
    name: f.name.trim().length < 2 ? "Please enter your name." : "",
    email: !/^\S+@\S+\.\S+$/.test(f.email) ? "Please enter a valid email address." : "",
    message: f.message.trim().length < 10 ? "Tell us a little more (at least 10 characters)." : "",
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (err.name || err.email || err.message) return;
    setS({ kind: "loading" });
    try {
      await apiJson("/contact", { json: f });
      setS({ kind: "ok", text: "" });
      setF(empty); setTouched(false);
    } catch (e) { setS({ kind: "error", text: friendlyError(e, "Network problem. Please try again.") }); }
  }

  if (s.kind === "ok")
    return (
      <div className="grid place-items-center px-4 py-14 text-center" role="status">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-gold to-gold-deep text-white ring-8 ring-blush"><Check size={36} strokeWidth={2.2} aria-hidden /></span>
        <h3 className="mt-6 font-serif text-3xl sm:text-4xl">Message sent</h3>
        <p className="mt-3 max-w-sm text-taupe-deep">Thank you — we have received your message and will reply by email, usually within one working day.</p>
        <button type="button" className="btn btn-ghost mt-8" onClick={() => setS({ kind: "idle" })}>Send another message</button>
      </div>
    );

  const field = (id: string, label: string, Icon: typeof User, error: string, input: React.ReactNode) => (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <Icon size={17} strokeWidth={1.6} aria-hidden className="pointer-events-none absolute left-4 top-[1.05rem] text-taupe-deep" />
        {input}
      </div>
      {touched && error && <p className="mt-1.5 flex items-center gap-1.5 text-xs text-danger"><CircleAlert size={13} aria-hidden />{error}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("cn", "Your name", User, err.name, <input id="cn" className="field !min-h-12 !pl-11" autoComplete="name" placeholder="e.g. Ananya Sharma" aria-invalid={touched && !!err.name} value={f.name} onChange={set("name")} />)}
        {field("ce", "Email address", Mail, err.email, <input id="ce" type="email" className="field !min-h-12 !pl-11" autoComplete="email" placeholder="you@example.com" aria-invalid={touched && !!err.email} value={f.email} onChange={set("email")} />)}
      </div>

      <div>
        <p className="label">What can we help with?</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Topic">
          {TOPICS.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={f.topic === t} onClick={() => setF({ ...f, topic: t })}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition ${f.topic === t ? "border-transparent bg-espresso text-ivory shadow-sm" : "border-line bg-white text-taupe-deep hover:border-gold hover:text-espresso"}`}>{t}</button>
          ))}
        </div>
      </div>

      {field("cm", "Your message", MessageSquare, err.message, <textarea id="cm" rows={6} className="field !pl-11 !pt-3.5" placeholder="Tell us how we can help — order number, style name or size if you have them." aria-invalid={touched && !!err.message} value={f.message} onChange={set("message")} maxLength={2000} />)}
      <p className="-mt-3 text-right text-xs text-taupe-deep tabular-nums">{f.message.length} / 2000</p>

      <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" name="company" value={f.company} onChange={set("company")} />

      {s.kind === "error" && <p role="alert" className="flex items-start gap-2 rounded-xl border border-danger/25 bg-red-50 p-3.5 text-sm text-danger"><CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />{s.text}</p>}

      <div className="flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-6">
        <button className="btn w-full !rounded-xl !border-transparent !text-white shadow-[0_14px_28px_-14px_rgba(35,26,29,.8)] hover:brightness-125 disabled:opacity-60 sm:w-auto sm:min-w-56" style={{ backgroundImage: "linear-gradient(90deg, #231a1d 0%, #5a2e3a 100%)" }} disabled={s.kind === "loading"}>
          {s.kind === "loading" ? <Loader2 size={16} className="animate-spin" /> : <><Send size={15} aria-hidden /> Send message</>}
        </button>
        <p className="flex items-center gap-1.5 text-xs text-taupe-deep"><Clock size={14} className="text-gold-deep" aria-hidden />We usually reply within one working day.</p>
      </div>
    </form>
  );
}

interface Tracking { orderId: string; status: string; placedAt: number; items: { name: string; size?: string; color?: string; quantity: number }[]; tracking: { carrier: string; trackingNumber: string; url?: string } | null }

const TRACK_STEPS = [
  { label: "Order placed", Icon: ClipboardCheck },
  { label: "Packed", Icon: Package },
  { label: "Shipped", Icon: Truck },
  { label: "Delivered", Icon: House },
] as const;
const STEP_OF: Record<string, number> = { processing: 0, packed: 1, shipped: 2, delivered: 3 };
const STATUS_COPY: Record<string, { title: string; text: string }> = {
  awaiting_payment: { title: "Awaiting payment", text: "We haven't received payment for this order yet. Once it's confirmed, we'll start preparing it." },
  processing: { title: "Order confirmed", text: "Thank you! We're preparing your order and will pack it shortly." },
  packed: { title: "Packed & ready", text: "Your order is packed and waiting to be picked up by our courier partner." },
  shipped: { title: "On its way", text: "Your order has left our studio and is on its way to you." },
  delivered: { title: "Delivered", text: "Your order has been delivered. We hope you love it!" },
  cancelled: { title: "Cancelled", text: "This order was cancelled. If you were charged, the amount will be refunded to your original payment method." },
};
const fmtDate = (ms: number) => new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

function TrackResult({ res, onReset }: { res: Tracking; onReset: () => void }) {
  const copy = STATUS_COPY[res.status] ?? { title: res.status.replace(/_/g, " "), text: "" };
  const step = STEP_OF[res.status] ?? -1;
  const bad = res.status === "cancelled";
  const units = res.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_60px_-40px_rgba(90,46,58,.45)]" role="status" aria-live="polite">
      <div className="relative overflow-hidden bg-gradient-to-br from-wine to-gold-deep px-6 py-7 text-ivory sm:px-8">
        <span className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10" aria-hidden />
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-ivory/75">Order ID · {res.orderId}</p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl">{copy.title}</h2>
        {copy.text && <p className="mt-2 max-w-md text-sm text-ivory/85">{copy.text}</p>}
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs"><CalendarDays size={13} aria-hidden />Placed on {fmtDate(res.placedAt)}</p>
      </div>

      <div className="space-y-7 p-6 sm:p-8">
        {!bad && step >= 0 && (
          <ol className="grid grid-cols-4" aria-label="Order progress">
            {TRACK_STEPS.map(({ label, Icon }, i) => {
              const done = i <= step;
              return (
                <li key={label} className="text-center" aria-current={i === step ? "step" : undefined}>
                  <div className="relative flex items-center justify-center">
                    {i > 0 && <span className={`absolute left-0 right-1/2 top-1/2 h-0.5 -translate-y-1/2 ${done ? "bg-gold" : "bg-line"}`} aria-hidden />}
                    {i < TRACK_STEPS.length - 1 && <span className={`absolute left-1/2 right-0 top-1/2 h-0.5 -translate-y-1/2 ${i < step ? "bg-gold" : "bg-line"}`} aria-hidden />}
                    <span className={`relative grid h-11 w-11 place-items-center rounded-full ring-4 ring-white transition ${done ? "bg-gradient-to-br from-gold to-gold-deep text-white" : "bg-cream text-taupe"} ${i === step ? "shadow-[0_0_0_6px_rgba(185,110,124,.18)]" : ""}`}>
                      {done && i < step ? <Check size={18} aria-hidden /> : <Icon size={18} strokeWidth={1.7} aria-hidden />}
                    </span>
                  </div>
                  <p className={`mt-2.5 text-[0.72rem] sm:text-xs ${done ? "font-semibold text-espresso" : "text-taupe-deep"}`}>{label}</p>
                </li>
              );
            })}
          </ol>
        )}
        {bad && <p className="flex items-start gap-2 rounded-xl border border-danger/25 bg-red-50 p-3.5 text-sm text-danger"><CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />Need help with this order? <Link className="underline" href="/contact">Contact us</Link>.</p>}

        {res.tracking && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-ivory p-4 sm:p-5">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blush text-gold-deep"><Truck size={19} strokeWidth={1.7} aria-hidden /></span>
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-taupe-deep">{res.tracking.carrier}</p>
                <p className="font-medium tabular-nums">{res.tracking.trackingNumber}</p>
              </div>
            </div>
            {res.tracking.url && <a className="btn btn-sm btn-ghost" href={res.tracking.url} target="_blank" rel="noopener noreferrer">Track with courier <ExternalLink size={14} aria-hidden /></a>}
          </div>
        )}

        <div>
          <p className="label !mb-3">{units} {units === 1 ? "item" : "items"} in this order</p>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {res.items.map((i, n) => (
              <li key={n} className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate font-medium">{i.name}</p>
                  {(i.size || i.color) && <p className="mt-0.5 text-xs text-taupe-deep">{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(" · ")}</p>}
                </div>
                <span className="shrink-0 rounded-full bg-cream px-2.5 py-1 text-xs font-medium tabular-nums">× {i.quantity}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-line pt-6 text-sm">
          <button type="button" className="inline-flex items-center gap-1.5 font-medium text-gold-deep hover:text-espresso" onClick={onReset}><Search size={15} aria-hidden />Track another order</button>
          <Link className="text-taupe-deep underline underline-offset-4 hover:text-espresso" href="/contact">Need help?</Link>
        </div>
      </div>
    </div>
  );
}

export function TrackForm({ art }: { art?: React.ReactNode }) {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [s, setS] = useState<Status>({ kind: "idle" });
  const [res, setRes] = useState<Tracking | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setS({ kind: "loading" }); setRes(null);
    try {
      setRes(await apiJson<Tracking>("/orders/track", { json: { orderId: orderId.trim(), email: email.trim() } }));
      setS({ kind: "idle" });
    } catch (e) { setS({ kind: "error", text: friendlyError(e, "Network problem. Please try again.") }); }
  }
  const reset = () => { setRes(null); setOrderId(""); setS({ kind: "idle" }); };
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-12">
      <div className="rounded-3xl border border-line bg-white/80 p-6 shadow-[0_30px_60px_-45px_rgba(90,46,58,.5)] backdrop-blur sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blush text-gold-deep"><PackageSearch size={22} strokeWidth={1.6} aria-hidden /></span>
        <h2 className="mt-5 font-serif text-2xl">Find your order</h2>
        <p className="mt-1.5 text-sm text-taupe-deep">You&apos;ll find your order ID in your confirmation email.</p>
        <form onSubmit={submit} className="mt-6 space-y-5">
          <div>
            <label className="label" htmlFor="to">Order ID</label>
            <div className="relative">
              <Hash size={17} strokeWidth={1.6} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-taupe-deep" />
              <input id="to" className="field !min-h-12 !pl-11 uppercase placeholder:normal-case" placeholder="ZB-XXXXXXXX" autoComplete="off" value={orderId} onChange={(e) => setOrderId(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="te">Email used at checkout</label>
            <div className="relative">
              <Mail size={17} strokeWidth={1.6} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-taupe-deep" />
              <input id="te" type="email" className="field !min-h-12 !pl-11" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          {s.kind === "error" && <p role="alert" className="flex items-start gap-2 rounded-xl border border-danger/25 bg-red-50 p-3.5 text-sm text-danger"><CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />{s.text}</p>}
          <button className="btn w-full !rounded-xl !border-transparent !text-white shadow-[0_14px_28px_-14px_rgba(35,26,29,.8)] hover:brightness-125 disabled:opacity-60" style={{ backgroundImage: "linear-gradient(90deg, #231a1d 0%, #5a2e3a 100%)" }} disabled={s.kind === "loading" || !orderId.trim() || !email.trim()}>
            {s.kind === "loading" ? <Loader2 size={16} className="animate-spin" /> : <><Search size={15} aria-hidden /> Track order</>}
          </button>
        </form>
        <p className="mt-6 flex items-start gap-2 border-t border-dashed border-line pt-5 text-xs text-taupe-deep"><User size={14} className="mt-px shrink-0 text-gold-deep" aria-hidden /><span>Have an account? See all your orders in <Link className="font-medium text-espresso underline underline-offset-2" href="/account/orders">My Orders</Link>.</span></p>
      </div>

      <div className="min-w-0">
        {res ? <TrackResult res={res} onReset={reset} /> : art}
      </div>
    </div>
  );
}
