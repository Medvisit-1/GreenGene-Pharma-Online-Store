import { Eye, EyeOff, Trash2, Download, AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Stars } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import {
  importTakealotReviews,
  showTopRatedTakealotReviews,
  setTakealotReviewVisibility,
  addTakealotReview,
  deleteTakealotReview,
} from "@/app/admin/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Takealot reviews" };

type SP = { added?: string; shown?: string; held?: string; missing?: string; manual?: string; error?: string; topshown?: string };

export default async function AdminTakealotReviews({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [reviews, products] = await Promise.all([
    prisma.takealotReview.findMany({
      orderBy: [{ visible: "desc" }, { rating: "desc" }, { helpful: "desc" }],
      include: { product: { select: { name: true } } },
    }),
    prisma.product.findMany({ where: { isCombo: false }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const shown = reviews.filter((r) => r.visible);
  const held = reviews.filter((r) => !r.visible);
  const input = "w-full rounded-xl border border-border bg-white px-3 py-2 text-sm";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Takealot reviews</h1>
        <div className="flex flex-wrap gap-2">
        <form action={showTopRatedTakealotReviews}>
          <ConfirmSubmit
            message="Show ALL 5-star Takealot reviews on the store? Many of them talk about symptoms and results (menopause, hot flushes, acne, weight loss). These can count as health claims on your own website. You are choosing to publish them. You can still hide any one later."
            className="inline-flex h-10 items-center gap-2 rounded-full border border-brand-600 px-5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            <Eye className="h-4 w-4" /> Show all 5-star reviews
          </ConfirmSubmit>
        </form>
        <form action={importTakealotReviews}>
          <ConfirmSubmit
            message="Load the Takealot reviews we collected for Estrogene and EstroLean? Ones already loaded are skipped."
            className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Download className="h-4 w-4" /> Load Takealot reviews
          </ConfirmSubmit>
        </form>
        </div>
      </div>

      {sp.topshown !== undefined && (
        <p role="status" className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          Now showing {sp.topshown} more 5-star review{sp.topshown === "1" ? "" : "s"}. Each product page shows its 8 best (most helpful first).
        </p>
      )}

      {sp.added !== undefined && (
        <p role="status" className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          Loaded {sp.added} new review{sp.added === "1" ? "" : "s"}: {sp.shown} now showing on the store, {sp.held} held back
          for a wording check.
          {sp.missing ? ` Could not find a product named: ${sp.missing}.` : ""}
        </p>
      )}
      {sp.manual && (
        <p role="status" className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          {sp.manual === "held"
            ? "Saved, but held back: it mentions health or results wording. Check it below before showing it."
            : "Saved and showing on the product page."}
        </p>
      )}
      {sp.error && <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Pick a product and write the review.</p>}

      <p className="text-sm text-muted-foreground">
        These show on each product page under the customer reviews, with the stars and the text only (no names). Reviews
        that talk about symptoms, results or health conditions are held back, because on your store they would count as
        health claims. You can look at them below and decide.
      </p>

      <section>
        <h2 className="mb-3 font-bold">Showing on the store ({shown.length})</h2>
        {shown.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">Nothing showing yet.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">{shown.map((r) => <Card key={r.id} r={r} />)}</div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-bold">Hidden ({held.length})</h2>
        {held.length === 0 ? (
          <p className="text-sm text-muted-foreground">None.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">{held.map((r) => <Card key={r.id} r={r} />)}</div>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-1 font-bold">Add a review by hand</h2>
        <p className="mb-4 text-xs text-muted-foreground">Copy the review text exactly as it is on Takealot. Do not add the customer&apos;s name.</p>
        <form action={addTakealotReview} className="grid gap-3 sm:grid-cols-2">
          <select name="productId" required className={input} defaultValue="">
            <option value="" disabled>Product…</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select name="rating" className={input} defaultValue="5">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n === 1 ? "" : "s"}</option>)}
          </select>
          <input name="reviewedOn" placeholder="Date on Takealot (e.g. 03 Nov 2026)" className={input} />
          <textarea name="body" required rows={3} placeholder="Review text" className={`${input} sm:col-span-2`} />
          <div className="sm:col-span-2"><Button type="submit">Add review</Button></div>
        </form>
      </section>
    </div>
  );
}

type Row = Awaited<ReturnType<typeof prisma.takealotReview.findMany<{ include: { product: { select: { name: true } } } }>>>[number];

function Card({ r }: { r: Row }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Stars rating={r.rating} />
        <span className="text-xs text-muted-foreground">{r.product.name.slice(0, 30)} · {r.reviewedOn ?? ""}</span>
      </div>
      <p className="mt-2 whitespace-pre-line text-sm text-foreground/80">{r.body}</p>
      {r.flagged && (
        <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Mentions symptoms, results or health wording. Only show it if you are happy it makes no medical claim.
        </p>
      )}
      <div className="mt-4 flex items-center gap-2">
        <form action={setTakealotReviewVisibility}>
          <input type="hidden" name="id" value={r.id} />
          <input type="hidden" name="visible" value={r.visible ? "0" : "1"} />
          <input type="hidden" name="confirmed" value="1" />
          {r.visible ? (
            <button className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted">
              <EyeOff className="h-3.5 w-3.5" /> Hide
            </button>
          ) : r.flagged ? (
            <ConfirmSubmit
              message="This review mentions health or results wording. Show it on the store anyway? Only do this if it makes no medical claim."
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Eye className="h-3.5 w-3.5" /> Show anyway
            </ConfirmSubmit>
          ) : (
            <button className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700">
              <Eye className="h-3.5 w-3.5" /> Show
            </button>
          )}
        </form>
        <form action={deleteTakealotReview} className="ml-auto">
          <input type="hidden" name="id" value={r.id} />
          <ConfirmSubmit message="Delete this review?" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
