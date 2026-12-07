import Link from "next/link";
import { accentClass, accentFor } from "@/lib/themes";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Truck, ShieldCheck, RotateCcw, Check, BadgeCheck, Info, Pill, TriangleAlert, CircleHelp, ChevronDown, FileDown } from "lucide-react";
import { ensureBundledInfoPacks } from "@/lib/info-packs";
import { productFaqLabel } from "@/lib/faq-content";
import { prisma } from "@/lib/prisma";
import { formatPrice, parseImages, slugify } from "@/lib/utils";
import { ProductGallery } from "@/components/product-gallery";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { MarketplaceLinks } from "@/components/marketplace-links";
import { Markdown } from "@/components/markdown";
import { Stars } from "@/components/stars";
import { ReviewForm } from "@/components/review-form";
import { getRatingMap } from "@/lib/reviews";
import { topTakealotReviews } from "@/lib/takealot-reviews";
import { getSettings } from "@/lib/settings";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { WishlistButton } from "@/components/wishlist-button";
import { NotifyMe } from "@/components/notify-me";
import { effectiveProductNote } from "@/lib/product-notes";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.shortDescription ?? product.description ?? undefined,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  await ensureBundledInfoPacks();
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product || !product.active) notFound();

  const images = parseImages(product.images);
  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.price;

  const related = await prisma.product.findMany({
    where: {
      active: true,
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    take: 4,
  });

  const takealotReviews = await topTakealotReviews(product.id);
  const relatedRatings = await getRatingMap(related.map((p) => p.id));
  const relatedWithRatings = related.map((p) => ({
    ...p,
    rating: relatedRatings.get(p.id)?.avg,
    reviewCount: relatedRatings.get(p.id)?.count,
  }));

  const reviews = await prisma.review.findMany({
    where: { productId: product.id, status: "approved" },
    orderBy: { createdAt: "desc" },
  });
  const { productDisclaimer } = await getSettings();
  const note = await effectiveProductNote(product, productDisclaimer);
  const faqLabel = productFaqLabel(product.name);
  const customer = product.stock <= 0 ? await getCurrentCustomer() : null;
  const reviewCount = reviews.length;
  const avgRating =
    reviewCount > 0
      ? reviews.reduce((n, r) => n + r.rating, 0) / reviewCount
      : 0;

  return (
    // Women's Health products keep the plum look; Men's Health gets charcoal & gold
    <div className={`mx-auto max-w-7xl px-4 py-10 ${accentClass(accentFor(product))}`}>
      <nav className="mb-6 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        <span className="px-1.5">/</span>
        <Link href="/products" className="hover:text-brand-700">Products</Link>
        {product.category && (
          <>
            <span className="px-1.5">/</span>
            <Link
              href={`/products?category=${product.category.slug}`}
              className="hover:text-brand-700"
            >
              {product.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={images} name={product.name} />

        <div>
          <h1 className="gg-pdp-title text-3xl font-bold tracking-tight text-balance">
            {product.name}
          </h1>

          {reviewCount > 0 && (
            <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm">
              <Stars rating={avgRating} />
              <span className="text-muted-foreground">
                {avgRating.toFixed(1)} · {reviewCount} review{reviewCount === 1 ? "" : "s"}
              </span>
            </a>
          )}

          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl font-semibold text-brand-700">
              {formatPrice(product.price)}
            </span>
            {onSale && (
              <span className="text-lg text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice!)}
              </span>
            )}
            {onSale && (
              <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-brand-900">
                Save {formatPrice(product.compareAtPrice! - product.price)}
              </span>
            )}
          </div>

          <p className="mt-2 text-sm">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-brand-600">
                <Check className="h-4 w-4" /> In stock
                {product.stock <= 10 && ` — only ${product.stock} left`}
              </span>
            ) : (
              <span className="gg-soldout-tag">Sold out · back soon</span>
            )}
          </p>

          {product.shortDescription && (
            <p className="mt-5 text-foreground/80">{product.shortDescription}</p>
          )}

          <div className="mt-7">
            <AddToCart
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: images[0],
                stock: product.stock,
              }}
            />
            {product.stock <= 0 && <div id="notify" className="scroll-mt-28"><NotifyMe productId={product.id} email={customer?.email ?? ""} /></div>}
            <div className="mt-3">
              <WishlistButton productId={product.id} variant="pill" />
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3 rounded-2xl border border-border p-4 sm:grid-cols-3">
            {[
              { icon: Truck, text: "Fast nationwide delivery" },
              { icon: ShieldCheck, text: "Genuine products" },
              { icon: RotateCcw, text: "Easy returns" },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-2 text-xs text-muted-foreground">
                <f.icon className="h-4 w-4 shrink-0 text-brand-600" />
                {f.text}
              </div>
            ))}
          </div>

          {product.description && (
            <div className="mt-8">
              <h2 className="mb-2 text-lg font-bold">Description</h2>
              <Markdown className="leading-relaxed text-foreground/80">
                {product.description}
              </Markdown>
            </div>
          )}

          {(product.howToUse || product.warnings) && (
            <div className="mt-8 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {product.howToUse && (
                <InfoSection title="How to use" icon={<Pill className="h-4 w-4" />} open>
                  <p className="whitespace-pre-line">{product.howToUse}</p>
                </InfoSection>
              )}
              {product.warnings && (
                <InfoSection title="Warnings & precautions" icon={<TriangleAlert className="h-4 w-4" />}>
                  <p className="whitespace-pre-line">{product.warnings}</p>
                </InfoSection>
              )}
            </div>
          )}

          {product.infoPackUrl && (
            <a
              href={product.infoPackUrl}
              download={`${slugify(faqLabel ?? product.name.split(/ [-—–(]/)[0])}-information-pack.pdf`}
              className="mt-6 flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-100"
            >
              <FileDown className="h-5 w-5 shrink-0 text-brand-600" />
              <span>
                Click here to download our {faqLabel ?? product.name.split(/ [-—–(]/)[0]} information pack{" "}
                <span className="font-normal text-muted-foreground">(PDF)</span>
              </span>
            </a>
          )}

          <Link
            href={`/faqs${faqLabel ? `#${slugify(faqLabel)}` : ""}`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
          >
            <CircleHelp className="h-4 w-4" /> Questions about {faqLabel ?? "this product"}? See our FAQs
          </Link>

          {product.sku && (
            <p className="mt-6 text-xs text-muted-foreground">SKU: {product.sku}</p>
          )}

          {note && (
            <div className="gg-important mt-6 flex gap-2.5 rounded-xl border border-border bg-surface/70 p-4 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <div className="space-y-1.5">
                {note.statement && (
                  <p>
                    <span className="font-semibold text-foreground">Important: </span>
                    {note.statement}
                  </p>
                )}
                {note.warning && (
                  <p>
                    <span className="font-semibold text-foreground">{note.statement ? "Warning: " : "Important: "}</span>
                    {note.warning}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Also available at (marketplace links) */}
      <MarketplaceLinks
        takealotUrl={product.takealotUrl}
        amazonUrl={product.amazonUrl}
        bobshopUrl={product.bobshopUrl}
      />

      {/* Reviews */}
      <section id="reviews" className="mt-16 scroll-mt-24">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Customer reviews</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Verified buyers may receive a reward for reviewing a product they bought — the reward is the
              same whatever the rating.{" "}
              <Link href="/rewards-terms" className="underline hover:text-brand-700">T&amp;Cs apply</Link>
            </p>
          </div>
          {reviewCount > 0 && (
            <div className="flex items-center gap-2">
              <Stars rating={avgRating} size={20} />
              <span className="text-sm text-muted-foreground">
                {avgRating.toFixed(1)} out of 5 · {reviewCount} review{reviewCount === 1 ? "" : "s"}
              </span>
            </div>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-4">
            {reviewCount === 0 ? (
              <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-border bg-surface p-5">
                  <div className="flex items-center justify-between">
                    <Stars rating={r.rating} />
                    <span className="text-xs text-muted-foreground">
                      {new Date(r.createdAt).toLocaleDateString("en-ZA")}
                    </span>
                  </div>
                  {r.title && <p className="mt-2 font-semibold">{r.title}</p>}
                  <p className="mt-1 text-sm text-foreground/80">{r.body}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <p className="text-xs font-medium text-brand-700">— {r.author}</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <ReviewForm productId={product.id} />
        </div>
      </section>

      {takealotReviews.length > 0 && (
        <section id="takealot-reviews" className="mt-12 scroll-mt-24">
          <h2 className="text-2xl font-semibold tracking-tight">Reviews from Takealot</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Written by customers who bought this product on Takealot. Names are not shown.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {takealotReviews.map((r) => (
              <figure key={r.id} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between gap-2">
                  <Stars rating={r.rating} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified on Takealot
                  </span>
                </div>
                <blockquote className="mt-3 whitespace-pre-line text-sm text-foreground/80">{r.body}</blockquote>
                {r.reviewedOn && <figcaption className="mt-3 text-xs text-muted-foreground">{r.reviewedOn.slice(3)}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {relatedWithRatings.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/** Collapsible product-info section (works without JavaScript). */
function InfoSection({ title, icon, open, children }: { title: string; icon: React.ReactNode; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 px-5 py-4 font-semibold text-brand-800 hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
        <span className="text-brand-600">{icon}</span>
        <span className="flex-1">{title}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-5 text-sm leading-relaxed text-foreground/80">{children}</div>
    </details>
  );
}
