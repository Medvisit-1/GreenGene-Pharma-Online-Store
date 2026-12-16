import { CheckCircle2, ExternalLink, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/auth";
import { parseImages } from "@/lib/utils";
import { parseHeroCards } from "@/lib/hero-cards";
import { resetHeroCards, saveHeroCards } from "@/app/admin/actions";
import { HeroEditor } from "@/components/admin/hero-editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hero bottles" };

export default async function AdminHero({ searchParams }: { searchParams: Promise<{ saved?: string; reset?: string; error?: string }> }) {
  await requireAdmin();
  const { saved, reset, error } = await searchParams;
  const [s, rows] = await Promise.all([
    getSettings(),
    prisma.product.findMany({
      where: { active: true },
      select: { id: true, name: true, slug: true, price: true, compareAtPrice: true, images: true, isCombo: true, featured: true, createdAt: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
  ]);
  const products = rows.map((p) => ({ id: p.id, name: p.name, price: p.price, compareAtPrice: p.compareAtPrice, images: parseImages(p.images) }));

  // The same built-in choice the homepage uses when nothing is set
  const find = (re: RegExp, combo = false) => rows.find((p) => p.isCombo === combo && re.test(p.slug));
  const singles = rows.filter((p) => !p.isCombo);
  const centre = find(/^estrogene/) ?? singles[0];
  const left = find(/ultimate-combo/, true) ?? rows.find((p) => p.isCombo) ?? singles.find((p) => p !== centre);
  const glow = find(/^glowgene/);
  const right = glow && glow !== centre ? glow : singles.find((p) => p !== centre && p !== left);
  const defaults = { left: left?.id ?? null, centre: centre?.id ?? null, right: right?.id ?? null };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1>Hero bottles</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose the products on the big card cluster at the top of your homepage. Prices and stock always come from the product.
          </p>
        </div>
        <Link href="/" target="_blank" className="gg-quick min-h-11"><ExternalLink className="h-4 w-4" /> View homepage</Link>
      </div>

      {saved && <p className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" /> Saved. The homepage now shows your choice.</p>}
      {reset && <p className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" /> Back to the built-in hero cards.</p>}
      {error && <p role="alert" className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {error.slice(0, 200)}</p>}

      <HeroEditor products={products} initial={parseHeroCards(s.heroCards)} defaults={defaults} saveAction={saveHeroCards} resetAction={resetHeroCards} />
    </div>
  );
}
