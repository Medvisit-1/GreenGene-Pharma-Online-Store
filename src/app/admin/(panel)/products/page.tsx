import Link from "next/link";
import { Plus, Layers, Wand2, Eye, EyeOff } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice, parseImages } from "@/lib/utils";
import { deleteProduct, setProductVisibility, splitProductDescriptions } from "@/app/admin/actions";
import { splitDescription } from "@/lib/product-info";
import { Button } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ split?: string }> }) {
  const { split } = await searchParams;
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: true },
  });
  // Products whose description still holds a dosage section or ⚠ warnings
  const splittable = products.filter((p) => {
    if (p.howToUse || p.warnings || !p.description) return false;
    const r = splitDescription(p.description);
    return !!(r.howToUse || r.warnings);
  }).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">
          Products <span className="whitespace-nowrap text-muted-foreground">({products.length})</span>
        </h1>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Link href="/admin/products/new?combo=1" className="min-w-0">
            <Button variant="outline" className="h-11 w-full whitespace-nowrap sm:h-10"><Layers className="h-4 w-4" /> Create combo</Button>
          </Link>
          <Link href="/admin/products/new" className="min-w-0">
            <Button className="h-11 w-full whitespace-nowrap sm:h-10"><Plus className="h-4 w-4" /> Add product</Button>
          </Link>
        </div>
      </div>

      {split !== undefined && (
        <p role="status" className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          {split === "0" ? "Nothing to move." : `Done — ${split} product${split === "1" ? "" : "s"} now have their own "How to use" and "Warnings" sections. Open a product to check or edit them.`}
        </p>
      )}

      {splittable > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-brand-300 bg-white px-4 py-3 text-sm">
          <p>
            <strong>{splittable} product{splittable === 1 ? "" : "s"}</strong> have dosage instructions or ⚠ warnings inside
            the description. Move them into the new <em>How to use</em> and <em>Warnings</em> sections on the product page?
          </p>
          <form action={splitProductDescriptions}>
            <ConfirmSubmit
              message={`Move the dosage and warning text of ${splittable} products into their own sections? You can edit each product afterwards.`}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Wand2 className="h-4 w-4" /> Move them now
            </ConfirmSubmit>
          </form>
        </div>
      )}

      {/* Phones: stacked cards. The product name link covers the whole card; action buttons sit above it. */}
      <ul className="space-y-3 md:hidden">
        {products.map((p) => {
          const img = parseImages(p.images)[0];
          return (
            <li key={p.id} className="relative flex gap-3 rounded-2xl border border-border bg-surface p-3 transition-colors focus-within:ring-2 focus-within:ring-brand-500 hover:bg-brand-50/40">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white">
                {img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt="" className="h-full w-full object-contain" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/products/${p.id}`}
                  className="line-clamp-2 break-words font-semibold leading-snug text-brand-800 underline-offset-2 outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:underline"
                >
                  {p.name}
                </Link>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.category?.name ?? "No category"}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="font-semibold">{formatPrice(p.price)}</span>
                  <span className={`text-xs ${p.stock === 0 ? "font-semibold text-red-600" : "text-muted-foreground"}`}>Stock {p.stock}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadges active={p.active} featured={p.featured} />
                </div>
                <div className="relative z-10 mt-2 flex items-center gap-2">
                  <VisibilityForm id={p.id} active={p.active} />
                  <DeleteForm id={p.id} name={p.name} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Tablet and laptop: tidy table, no sideways scrolling */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface md:block">
        <table className="w-full table-fixed text-sm">
          <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-brand-800">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="hidden w-32 px-3 py-3 lg:table-cell">Category</th>
              <th className="w-24 px-3 py-3">Price</th>
              <th className="w-16 px-3 py-3">Stock</th>
              <th className="w-36 px-3 py-3">Status</th>
              <th className="w-44 px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((p) => {
              const img = parseImages(p.images)[0];
              return (
                <tr key={p.id} className="relative hover:bg-brand-50/40 focus-within:bg-brand-50/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white">
                        {img && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={img} alt="" className="h-full w-full object-contain" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="line-clamp-2 break-words font-medium text-brand-800 underline-offset-2 outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:underline"
                        >
                          {p.name}
                        </Link>
                        <span className="block truncate text-xs text-muted-foreground lg:hidden">{p.category?.name ?? ""}</span>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-3 py-3 text-muted-foreground lg:table-cell"><span className="line-clamp-2">{p.category?.name ?? "—"}</span></td>
                  <td className="px-3 py-3 font-medium">{formatPrice(p.price)}</td>
                  <td className="px-3 py-3">
                    <span className={p.stock === 0 ? "text-red-600" : ""}>{p.stock}</span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1"><StatusBadges active={p.active} featured={p.featured} /></div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="relative z-10 flex items-center justify-end gap-1">
                      <VisibilityForm id={p.id} active={p.active} />
                      <DeleteForm id={p.id} name={p.name} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadges({ active, featured }: { active: boolean; featured: boolean }) {
  return (
    <>
      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${active ? "bg-brand-100 text-brand-700" : "bg-gray-200 text-gray-600"}`}>
        {active ? "Visible in store" : "Hidden from store"}
      </span>
      {featured && <span className="rounded-full bg-accent/30 px-2 py-0.5 text-xs font-semibold text-brand-800">Featured</span>}
    </>
  );
}

function VisibilityForm({ id, active }: { id: string; active: boolean }) {
  return (
    <form action={setProductVisibility}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="visible" value={active ? "0" : "1"} />
      <button
        type="submit"
        title={active ? "Hide this product from customers" : "Show this product to customers"}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-brand-700 outline-none ring-1 ring-brand-200 hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-500 md:ring-0"
      >
        {active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        {active ? "Hide" : "Show"}
      </button>
    </form>
  );
}

function DeleteForm({ id, name }: { id: string; name: string }) {
  return (
    <form action={deleteProduct}>
      <input type="hidden" name="id" value={id} />
      <ConfirmSubmit
        message={`Delete "${name}"? This cannot be undone.`}
        className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-medium text-red-600 hover:bg-red-50"
      >
        Delete
      </ConfirmSubmit>
    </form>
  );
}
