"use client";

import { useRef, useState } from "react";
import { Loader2, Search, UploadCloud } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { HERO_SLOTS, type HeroCards, type HeroSlotKey } from "@/lib/hero-cards";

export type HeroProduct = {
  id: string;
  name: string;
  price: number; // cents
  compareAtPrice: number | null;
  images: string[];
};

type State = { productId: string; title: string; image: string; link: string };
type Defaults = Record<HeroSlotKey, string | null>;

const LABEL: Record<HeroSlotKey, string> = { left: "Left card", centre: "Centre card (main bottle)", right: "Right card" };
const input =
  "min-h-11 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";
const small = "mb-1 block text-xs font-medium text-muted-foreground";
const shortName = (full: string) => full.split(/\s+[-–—]\s+/)[0].trim();

export function HeroEditor({
  products,
  initial,
  defaults,
  resetAction,
  saveAction,
}: {
  products: HeroProduct[];
  initial: HeroCards;
  defaults: Defaults;
  saveAction: (fd: FormData) => void | Promise<void>;
  resetAction: () => void | Promise<void>;
}) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const start = (k: HeroSlotKey): State => {
    const s = initial[k];
    const ok = s && byId.has(s.productId);
    return { productId: ok ? s!.productId : "", title: ok ? s!.title ?? "" : "", image: ok ? s!.image ?? "" : "", link: ok ? s!.link ?? "" : "" };
  };
  const [st, setSt] = useState<Record<HeroSlotKey, State>>({ left: start("left"), centre: start("centre"), right: start("right") });
  const set = (k: HeroSlotKey, patch: Partial<State>) => setSt((s) => ({ ...s, [k]: { ...s[k], ...patch } }));

  const effective = (k: HeroSlotKey) => byId.get(st[k].productId || defaults[k] || "") ?? null;
  const touched = (k: HeroSlotKey) => !!(st[k].productId || st[k].title.trim() || st[k].image.trim() || st[k].link.trim());

  const ids = HERO_SLOTS.map((k) => effective(k)?.id).filter(Boolean) as string[];
  const duplicate = new Set(ids).size !== ids.length;

  const payload: HeroCards = {};
  for (const k of HERO_SLOTS) {
    const p = effective(k);
    if (!touched(k) || !p) continue;
    payload[k] = {
      productId: p.id,
      ...(st[k].title.trim() && { title: st[k].title.trim() }),
      ...(st[k].image.trim() && { image: st[k].image.trim() }),
      ...(st[k].link.trim() && { link: st[k].link.trim() }),
    };
  }

  return (
    <form action={saveAction} className="space-y-5">
      <input type="hidden" name="heroCards" value={JSON.stringify(payload)} />

      <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <h2>Preview</h2>
        <p className="mb-3 text-xs text-muted-foreground">How the three cards will look. Updates as you choose.</p>
        <Preview st={st} effective={effective} />
      </section>

      {HERO_SLOTS.map((k) => (
        <SlotEditor key={k} slot={k} state={st[k]} products={products} def={byId.get(defaults[k] ?? "") ?? null} current={effective(k)} onChange={(p) => set(k, p)} />
      ))}

      {duplicate && (
        <p role="alert" className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          The same product is on two cards. Pick a different product for one of them before saving.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={duplicate} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[color:var(--g-plum)] px-6 text-sm font-semibold text-[color:var(--g-on-primary)] disabled:opacity-50">
          Save hero cards
        </button>
        <button type="submit" formAction={resetAction} formNoValidate onClick={(e) => { if (!confirm("Go back to the built-in hero cards?")) e.preventDefault(); }}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-white px-6 text-sm font-semibold">
          Reset to default
        </button>
      </div>
    </form>
  );
}

function Preview({ st, effective }: { st: Record<HeroSlotKey, State>; effective: (k: HeroSlotKey) => HeroProduct | null }) {
  const card = (k: HeroSlotKey, cls: string, style: React.CSSProperties) => {
    const p = effective(k);
    if (!p) return null;
    const img = st[k].image.trim() || p.images[0];
    const sale = p.compareAtPrice != null && p.compareAtPrice > p.price;
    return (
      <div key={k} className={`absolute left-1/2 top-1/2 flex flex-col items-center gap-1 rounded-2xl border px-2 pb-2 pt-3 text-center text-[#F4F6F0] ${cls}`}
        style={{ background: "linear-gradient(160deg,#18220f,#080c07)", borderColor: k === "centre" ? "rgba(184,227,86,.75)" : "rgba(244,246,240,.14)", ...style }}>
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {img ? <img src={img} alt="" className="h-full max-h-full w-auto object-contain" /> : <span className="text-[10px] opacity-60">No picture</span>}
        </div>
        <span className="line-clamp-1 w-full text-[11px] font-medium leading-tight">{st[k].title.trim() || shortName(p.name)}</span>
        <span className="text-[11px] font-bold text-[#b8e356]">{formatPrice(p.price)}{sale && <s className="ml-1 font-normal opacity-60">{formatPrice(p.compareAtPrice!)}</s>}</span>
        {k === "centre" && <span className="rounded-full border border-white/40 px-2 py-0.5 text-[8px] uppercase tracking-widest">View product</span>}
      </div>
    );
  };
  return (
    <div className="relative mx-auto h-60 w-full max-w-md overflow-hidden rounded-2xl bg-[#0c1a0e]" style={{ perspective: 600 }}>
      {card("left", "z-10 h-32 w-24 opacity-90", { marginLeft: "-8.1rem", marginTop: "-4rem", transform: "rotateY(28deg) rotateZ(-3deg)" })}
      {card("right", "z-10 h-32 w-24 opacity-90", { marginLeft: "2.1rem", marginTop: "-4rem", transform: "rotateY(-28deg) rotateZ(3deg)" })}
      {card("centre", "z-20 h-48 w-32 shadow-xl", { marginLeft: "-4rem", marginTop: "-6rem" })}
    </div>
  );
}

function SlotEditor({ slot, state, products, def, current, onChange }: {
  slot: HeroSlotKey; state: State; products: HeroProduct[]; def: HeroProduct | null; current: HeroProduct | null; onChange: (p: Partial<State>) => void;
}) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [upErr, setUpErr] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const shown = products.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));

  async function upload(f: File) {
    setBusy(true); setUpErr("");
    const fd = new FormData();
    fd.append("file", f);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) onChange({ image: data.url });
      else setUpErr(data.error || "Upload failed.");
    } catch { setUpErr("Upload failed."); } finally { setBusy(false); }
  }

  const row = (active: boolean) =>
    `flex min-h-11 w-full items-center gap-3 rounded-xl border px-2 py-1.5 text-left text-sm ${active ? "border-brand-600 bg-brand-50 font-semibold" : "border-border bg-white"}`;
  const thumb = (src?: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    src ? <img src={src} alt="" className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain" /> : <span className="h-10 w-10 shrink-0 rounded-lg bg-muted" />
  );

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
      <h2>{LABEL[slot]}</h2>
      <p className="mb-3 text-xs text-muted-foreground">
        Showing: <b>{current ? current.name : "nothing"}</b>{!state.productId && def ? " (built-in choice)" : ""}
      </p>

      <label className={small}>Product</label>
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className={`${input} pl-9`} />
      </div>
      <div role="radiogroup" aria-label={`${LABEL[slot]} product`} className="mb-4 max-h-56 space-y-1.5 overflow-y-auto pr-1">
        {!q && (
          <button type="button" role="radio" aria-checked={!state.productId} className={row(!state.productId)} onClick={() => onChange({ productId: "" })}>
            {thumb(def?.images[0])}<span className="min-w-0 flex-1 truncate">Built-in choice{def ? `: ${shortName(def.name)}` : ""}</span>
          </button>
        )}
        {shown.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={state.productId === p.id} className={row(state.productId === p.id)} onClick={() => onChange({ productId: p.id, image: "" })}>
            {thumb(p.images[0])}
            <span className="min-w-0 flex-1 truncate">{p.name}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{formatPrice(p.price)}</span>
          </button>
        ))}
        {shown.length === 0 && <p className="px-2 py-3 text-sm text-muted-foreground">No product matches.</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={small} htmlFor={`t-${slot}`}>Label on the card (optional)</label>
          <input id={`t-${slot}`} value={state.title} maxLength={60} onChange={(e) => onChange({ title: e.target.value })}
            placeholder={current ? shortName(current.name) : ""} className={input} />
        </div>
        <div>
          <label className={small} htmlFor={`l-${slot}`}>Where it goes when tapped (optional)</label>
          <input id={`l-${slot}`} value={state.link} onChange={(e) => onChange({ link: e.target.value })}
            placeholder="Default: the product page. Or /products/zenax" className={input} inputMode="url" autoCapitalize="off" />
        </div>
      </div>

      <div className="mt-4">
        <label className={small}>Picture</label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onChange({ image: "" })}
            className={`flex min-h-11 items-center gap-2 rounded-xl border px-2 py-1 text-xs ${!state.image ? "border-brand-600 bg-brand-50 font-semibold" : "border-border bg-white"}`}>
            {thumb(current?.images[0])}Product&apos;s first picture
          </button>
          {(current?.images ?? []).slice(1, 8).map((src) => (
            <button key={src} type="button" onClick={() => onChange({ image: src })} aria-label="Use this picture" aria-pressed={state.image === src}
              className={`grid min-h-11 min-w-11 place-items-center rounded-xl border p-1 ${state.image === src ? "border-brand-600 bg-brand-50" : "border-border bg-white"}`}>
              {thumb(src)}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input value={state.image} onChange={(e) => onChange({ image: e.target.value })} placeholder="Or paste a picture address (https://…)" aria-label="Picture address" className={input} inputMode="url" autoCapitalize="off" />
          <button type="button" onClick={() => file.current?.click()} disabled={busy}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-medium">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} Upload
          </button>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
        </div>
        {upErr && <p role="alert" className="mt-1 text-xs text-red-600">{upErr}</p>}
        {slot === "centre" && <p className="mt-2 text-xs text-muted-foreground">The Estrogene centre card shows the animated 3D bottle; choosing a picture here replaces it with that picture.</p>}
      </div>
    </section>
  );
}
