"use client";

import { useMemo, useState } from "react";
import { Trash2, ChevronUp, ChevronDown, Plus } from "lucide-react";

type ProductOpt = {
  id: string;
  name: string;
  price: number; // cents
  compareAtPrice: number | null; // cents
};

type Row = { productId: string; promo: string; was: string }; // promo/was in Rands (string)

const input =
  "w-full rounded-xl border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-400";

const toR = (cents: number) => (cents / 100).toFixed(2);
const toCents = (r: string) => Math.max(0, Math.round((parseFloat(r) || 0) * 100));

/**
 * Curate the "Meet our new range" carousel: pick products from the shop and set
 * a display-only promotional price + "instead of" price for each. Serializes to
 * a single hidden input (`newRangeItems`) as JSON with prices in cents.
 */
export function NewRangeEditor({
  name,
  initial,
  products,
}: {
  name: string;
  initial: { productId: string; promo: number; was: number }[];
  products: ProductOpt[];
}) {
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const [rows, setRows] = useState<Row[]>(
    initial
      .filter((i) => byId.has(i.productId))
      .map((i) => ({ productId: i.productId, promo: toR(i.promo), was: toR(i.was) }))
  );

  const used = new Set(rows.map((r) => r.productId));
  const available = products.filter((p) => !used.has(p.id));

  const update = (i: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const remove = (i: number) => setRows((rs) => rs.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) =>
    setRows((rs) => {
      const j = i + dir;
      if (j < 0 || j >= rs.length) return rs;
      const next = [...rs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const add = (id: string) => {
    const p = byId.get(id);
    if (!p) return;
    setRows((rs) => [
      ...rs,
      { productId: id, promo: toR(p.price), was: toR(p.compareAtPrice ?? p.price) },
    ]);
  };

  const serialized = JSON.stringify(
    rows.map((r) => ({ productId: r.productId, promo: toCents(r.promo), was: toCents(r.was) }))
  );

  return (
    <div>
      <input type="hidden" name={name} value={serialized} />

      <div className="space-y-3">
        {rows.length === 0 && (
          <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
            No products yet. Add one below.
          </p>
        )}
        {rows.map((r, i) => {
          const p = byId.get(r.productId);
          return (
            <div key={r.productId} className="rounded-xl border border-border p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="font-semibold text-brand-800">{p?.name ?? "Unknown product"}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Move up"
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"><ChevronUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} title="Move down"
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"><ChevronDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => remove(i)} title="Remove"
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Promotional price (R)</label>
                  <input inputMode="decimal" value={r.promo} onChange={(e) => update(i, { promo: e.target.value })} className={input} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Instead of (R)</label>
                  <input inputMode="decimal" value={r.was} onChange={(e) => update(i, { was: e.target.value })} className={input} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {available.length > 0 ? (
        <label className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><Plus className="h-4 w-4" /> Add product</span>
          <select
            value=""
            onChange={(e) => { if (e.target.value) add(e.target.value); }}
            className="min-w-0 max-w-full flex-1 rounded-xl border border-border bg-white px-3 py-2.5 text-sm sm:min-w-56 sm:flex-none"
          >
            <option value="">Choose a product…</option>
            {available.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>
      ) : (
        <p className="mt-4 text-xs text-muted-foreground">All products have been added.</p>
      )}
    </div>
  );
}
