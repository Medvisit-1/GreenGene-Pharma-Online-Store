"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { updateSettings, getSettings } from "@/lib/settings";
import { importantNote } from "@/lib/label-statements";
import { saveProductNoteOverride, clearProductNoteOverride } from "@/lib/product-notes";
import { parseNewReleaseCards } from "@/lib/new-release";
import { parseNewRangeItems } from "@/lib/new-range";
import { HERO_SLOTS, cleanUrl, type HeroCards } from "@/lib/hero-cards";
import { THEME_PRESETS, resolveAdminTheme, resolveTheme } from "@/lib/themes";
import { GATEWAYS, saveGatewayStates } from "@/lib/payments";
import {
  computeTotals,
  parseLines,
  companyFromSettings,
  bankFromSettings,
} from "@/lib/invoice";
import {
  tiersFromSettings,
  parseQuoteLines,
  quoteSubtotal,
  companyFromSettings as wholesaleCompanyFromSettings,
} from "@/lib/wholesale";
import {
  checkCredentials,
  setSession,
  clearSession,
  requireAdmin,
} from "@/lib/auth";

/* ---------------- Auth ---------------- */

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!checkCredentials(email, password)) {
    redirect("/admin/login?error=1");
  }
  await setSession();
  redirect("/admin");
}

export async function logoutAction() {
  await clearSession();
  redirect("/admin/login");
}

/* ---------------- Helpers ---------------- */

function randsToCents(v: FormDataEntryValue | null): number {
  const n = parseFloat(String(v ?? "0").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

function parseImageLines(v: FormDataEntryValue | null): string {
  const list = String(v ?? "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return JSON.stringify(list);
}

/* ---------------- Products ---------------- */

/** Information packs must be our own uploaded/bundled PDFs (or an https link). */
function safePackUrl(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").trim().slice(0, 500);
  return /^(\/(uploads|info-packs)\/[\w.-]+\.pdf|https:\/\/\S+)$/i.test(s) ? s : null;
}

export async function saveProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const data = {
    name,
    slug: String(formData.get("slug") ?? "").trim() || slugify(name),
    shortDescription: String(formData.get("shortDescription") ?? "") || null,
    description: String(formData.get("description") ?? "") || null,
    price: randsToCents(formData.get("price")),
    compareAtPrice: formData.get("compareAtPrice")
      ? randsToCents(formData.get("compareAtPrice"))
      : null,
    unitCost: formData.get("unitCost") ? randsToCents(formData.get("unitCost")) : null,
    rrp: formData.get("rrp") ? randsToCents(formData.get("rrp")) : null,
    sku: String(formData.get("sku") ?? "") || null,
    stock: parseInt(String(formData.get("stock") ?? "0"), 10) || 0,
    brand: String(formData.get("brand") ?? "") || null,
    takealotUrl: String(formData.get("takealotUrl") ?? "").trim() || null,
    amazonUrl: String(formData.get("amazonUrl") ?? "").trim() || null,
    bobshopUrl: String(formData.get("bobshopUrl") ?? "").trim() || null,
    categoryId: String(formData.get("categoryId") ?? "") || null,
    images: parseImageLines(formData.get("images")),
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
    isCombo: formData.get("isCombo") === "on",
    supplyDays: Math.min(365, parseInt(String(formData.get("supplyDays") ?? ""), 10) || 0) || null,
    howToUse: String(formData.get("howToUse") ?? "").trim().slice(0, 5000) || null,
    warnings: String(formData.get("warnings") ?? "").trim().slice(0, 5000) || null,
    infoPackUrl: safePackUrl(formData.get("infoPackUrl")),
  };

  if (id) {
    await prisma.product.update({ where: { id }, data });
  } else {
    await prisma.product.create({ data });
  }
  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products?saved=1");
}

/**
 * One-off helper: move the "Suggested Use / How to use / Dosage" section and ⚠
 * warning lines out of each description into their own product-page sections.
 * Only touches products whose "How to use" and "Warnings" are still empty.
 */
export async function splitProductDescriptions() {
  await requireAdmin();
  const { splitDescription } = await import("@/lib/product-info");
  const products = await prisma.product.findMany({ where: { howToUse: null, warnings: null, description: { not: null } } });
  let changed = 0;
  for (const p of products) {
    const r = splitDescription(p.description!);
    if (!r.howToUse && !r.warnings) continue;
    await prisma.product.update({
      where: { id: p.id },
      data: { description: r.description, howToUse: r.howToUse || null, warnings: r.warnings || null },
    });
    changed++;
  }
  revalidatePath("/admin/products");
  redirect(`/admin/products?split=${changed}`);
}

/** Show or hide a product on the live store (the "active" flag) without opening the editor. */
export async function setProductVisibility(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const visible = formData.get("visible") === "1";
  if (!id) return;
  await prisma.product.update({ where: { id }, data: { active: visible } });
  revalidatePath("/admin/products");
  revalidatePath("/", "layout");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
}

/* ---------------- Orders ---------------- */

/** Permanently delete an order (its line items cascade away). */
export async function deleteOrder(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  // A paid order deleted before it shipped = cancelled: GeneFlow puts the bottles back (no read when the feature is off)
  const { geneflowEnabled, sendOrderEvent } = await import("@/lib/geneflow-webhook");
  const doomed = geneflowEnabled()
    ? await prisma.order.findUnique({ where: { id }, include: { items: true } }).catch(() => null)
    : null;
  await prisma.order.delete({ where: { id } });
  if (doomed?.stockDeducted && doomed.paymentStatus === "paid" && doomed.status !== "fulfilled") {
    void sendOrderEvent("order.cancelled", doomed);
  }
  revalidatePath("/admin/orders");
}

/** Update payment status only (fulfilment is handled separately). */
export async function updateOrder(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const paymentStatus = String(formData.get("paymentStatus") ?? "unpaid");
  const before = await prisma.order.findUnique({ where: { id }, select: { paymentStatus: true, stockDeducted: true } });
  await prisma.order.update({ where: { id }, data: { paymentStatus } });
  // If the admin marks it paid, deduct stock (idempotent — runs once)
  if (paymentStatus === "paid") {
    const { finalizePaidOrder } = await import("@/lib/inventory");
    await finalizePaidOrder(id);
  } else if (before?.paymentStatus === "paid" && before.stockDeducted) {
    // Paid -> refunded (or -> unpaid/failed = cancelled): tell GeneFlow once, on this transition only
    const { notifyGeneflowReversal } = await import("@/lib/inventory");
    notifyGeneflowReversal(paymentStatus === "refunded" ? "order.refunded" : "order.cancelled", id);
  }
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
}

/** Mark an order fulfilled / unfulfilled. */
export async function setFulfillment(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) === "fulfilled" ? "fulfilled" : "unfulfilled";
  const existing = await prisma.order.findUnique({ where: { id } });
  await prisma.order.update({
    where: { id },
    data: {
      status,
      // Timeline: shipped when first fulfilled; un-fulfilling clears it
      ...(status === "fulfilled"
        ? existing?.shippedAt ? {} : { shippedAt: new Date() }
        : { shippedAt: null }),
    },
  });
  // Email the customer when newly fulfilled
  if (status === "fulfilled" && existing?.status !== "fulfilled") {
    const { sendOrderShipped } = await import("@/lib/email");
    await sendOrderShipped(id);
  }
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
}

/** Fulfil every paid order that hasn't been fulfilled yet, emailing each customer. */
export async function fulfillAllPaid() {
  await requireAdmin();
  const pending = await prisma.order.findMany({
    where: { paymentStatus: "paid", status: "unfulfilled" },
    select: { id: true },
  });
  const { sendOrderShipped } = await import("@/lib/email");
  let done = 0;
  const queue = [...pending];
  const worker = async () => {
    for (let o = queue.shift(); o; o = queue.shift()) {
      // Claim it, so a double click (or another admin) can't email the customer twice
      const claim = await prisma.order.updateMany({
        where: { id: o.id, status: "unfulfilled" },
        data: { status: "fulfilled", shippedAt: new Date() },
      });
      if (claim.count !== 1) continue;
      done++;
      await sendOrderShipped(o.id).catch(() => {});
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  revalidatePath("/admin/orders");
  redirect(`/admin/orders?fulfilled=${done}`);
}

export async function saveTracking(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const trackingNumber = String(formData.get("trackingNumber") ?? "").trim();
  const trackingUrl = String(formData.get("trackingUrl") ?? "").trim();
  await prisma.order.update({
    where: { id },
    data: {
      trackingNumber: trackingNumber || null,
      trackingUrl: trackingUrl || null,
      // Adding tracking fulfils the order
      ...(trackingNumber ? { status: "fulfilled" } : {}),
    },
  });
  if (trackingNumber) {
    await prisma.order.updateMany({ where: { id, shippedAt: null }, data: { shippedAt: new Date() } });
  }
  // Notify the customer with their tracking details
  if (trackingNumber) {
    const { sendOrderShipped } = await import("@/lib/email");
    await sendOrderShipped(id);
  }
  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?saved=1`);
}

/* ---------------- Promotions ---------------- */

export async function savePromotion(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const type = String(formData.get("type") ?? "percent");
  const rawValue = parseFloat(String(formData.get("value") ?? "0")) || 0;
  const data = {
    code: String(formData.get("code") ?? "").trim().toUpperCase(),
    type,
    value: type === "fixed" ? Math.round(rawValue * 100) : Math.round(rawValue),
    minSpend: randsToCents(formData.get("minSpend")),
    active: formData.get("active") === "on",
  };
  if (id) {
    await prisma.promotion.update({ where: { id }, data });
  } else {
    await prisma.promotion.create({ data });
  }
  revalidatePath("/admin/promotions");
  revalidatePath("/promotions");
  redirect("/admin/promotions?saved=1");
}

export async function deletePromotion(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.promotion.delete({ where: { id } });
  revalidatePath("/admin/promotions");
  revalidatePath("/promotions");
}

/* ---------------- Reviews ---------------- */

export async function setReviewStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  await prisma.review.update({ where: { id }, data: { status } });
  revalidatePath("/admin/reviews");
}

export async function deleteReview(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.review.delete({ where: { id } });
  revalidatePath("/admin/reviews");
}

/* ---------------- Settings ---------------- */

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  await updateSettings({
    contactPhone: String(formData.get("contactPhone") ?? ""),
    contactEmail: String(formData.get("contactEmail") ?? ""),
    contactAddress: String(formData.get("contactAddress") ?? ""),
    contactHours: String(formData.get("contactHours") ?? ""),
    shippingFlat: String(randsToCents(formData.get("shippingFlat"))),
    freeShippingThreshold: String(randsToCents(formData.get("freeShippingThreshold"))),
    legalInfoOfficer: String(formData.get("legalInfoOfficer") ?? "").trim(),
    productDisclaimer: String(formData.get("productDisclaimer") ?? "").trim(),
  });
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}

export async function saveFrontShop(formData: FormData) {
  await requireAdmin();
  const g = (k: string) => String(formData.get(k) ?? "");
  const on = (k: string) => (formData.get(k) === "on" ? "1" : "0");
  await updateSettings({
    announcement: g("announcement").slice(0, 200),
    homeTagline: g("homeTagline").slice(0, 80),
    homeSlidesHeading: g("homeSlidesHeading").slice(0, 60),
    homeSlideRewards: on("homeSlideRewards"),
    homeSlideOffer: on("homeSlideOffer"),
    homeSlideArticle: on("homeSlideArticle"),
    homeShowJourney: on("homeShowJourney"),
    homeShowRoutine: on("homeShowRoutine"),
    homeShowPopular: on("homeShowPopular"),
    homePopularHeading: g("homePopularHeading").slice(0, 60),
    homeRewardsPhoto: g("homeRewardsPhoto"),
    newReleaseEnabled: on("newReleaseEnabled"),
    newReleaseHeading: g("newReleaseHeading"),
    newReleaseCards: JSON.stringify(parseNewReleaseCards(g("newReleaseCards"))),
    newRangeEnabled: on("newRangeEnabled"),
    newRangeHeading: g("newRangeHeading").slice(0, 60),
    newRangeItems: JSON.stringify(parseNewRangeItems(g("newRangeItems"))),
    marqueeEnabled: on("marqueeEnabled"),
    marqueeText: g("marqueeText"),
    marqueeSpeed: String(parseInt(g("marqueeSpeed"), 10) || 30),
  });
  revalidatePath("/", "layout");
  redirect("/admin/front-shop?saved=1");
}

/* ---------------- Homepage hero cards ---------------- */

const heroError = (msg: string): never => redirect(`/admin/hero?error=${encodeURIComponent(msg)}`);

export async function saveHeroCards(formData: FormData) {
  await requireAdmin();
  let raw: Record<string, Record<string, unknown> | null | undefined> = {};
  try {
    const parsed = JSON.parse(String(formData.get("heroCards") ?? "{}"));
    if (parsed && typeof parsed === "object") raw = parsed;
  } catch {
    heroError("Could not read the form. Please try again.");
  }
  const names: Record<string, string> = { left: "Left card", centre: "Centre card", right: "Right card" };
  const out: HeroCards = {};
  const used = new Set<string>();
  for (const k of HERO_SLOTS) {
    const r = raw[k];
    const productId = String(r?.productId ?? "").trim();
    if (!r || !productId) continue; // not set: keeps the built-in choice
    const product = await prisma.product.findFirst({ where: { id: productId, active: true }, select: { id: true } });
    if (!product) heroError(`${names[k]}: that product does not exist or is hidden. Pick another one.`);
    if (used.has(productId)) heroError(`${names[k]}: this product is already used on another card. Pick a different one.`);
    used.add(productId);
    const title = String(r.title ?? "").trim().slice(0, 60);
    const image = String(r.image ?? "").trim();
    const link = String(r.link ?? "").trim();
    if (image && !cleanUrl(image)) heroError(`${names[k]}: the image must be an upload or a web address starting with https://`);
    if (link && !cleanUrl(link)) heroError(`${names[k]}: the link must start with / (for example /products/zenax) or https://`);
    out[k] = { productId, ...(title && { title }), ...(image && { image: cleanUrl(image) }), ...(link && { link: cleanUrl(link) }) };
  }
  await updateSettings({ heroCards: Object.keys(out).length ? JSON.stringify(out) : "" });
  revalidatePath("/");
  revalidatePath("/admin/hero");
  redirect("/admin/hero?saved=1");
}

export async function resetHeroCards() {
  await requireAdmin();
  await updateSettings({ heroCards: "" });
  revalidatePath("/");
  revalidatePath("/admin/hero");
  redirect("/admin/hero?reset=1");
}

export async function saveAppearance(formData: FormData) {
  await requireAdmin();
  const target = String(formData.get("target") ?? "both");
  const raw = String(formData.get("preset") ?? "");
  let preset = THEME_PRESETS.some((t) => t.id === raw) ? raw : THEME_PRESETS[0].id;
  let custom = "";
  if (raw === "custom") {
    const pick = (k: string) => String(formData.get(k) ?? "");
    const picked = { primary: pick("primary"), accent: pick("accent"), secondary: pick("secondary"), background: pick("background"), ink: pick("ink") };
    // resolveTheme drops anything that isn't a #rrggbb colour
    preset = "custom";
    custom = JSON.stringify(resolveTheme("custom", JSON.stringify(picked)).colors);
  }

  const s = await getSettings();
  const values: Record<string, string> = {};
  if (target === "shop" || target === "both") {
    values.themePreset = preset;
    values.themeCustom = custom || s.themeCustom;
    // An admin that was following the shop keeps its current look when only the shop changes
    if (target === "shop" && !s.adminThemePreset) {
      const now = resolveAdminTheme(s);
      values.adminThemePreset = now.id;
      values.adminThemeCustom = JSON.stringify(now.colors);
    }
  }
  if (target === "admin" || target === "both") {
    values.adminThemePreset = preset;
    values.adminThemeCustom = custom || s.adminThemeCustom;
  }
  await updateSettings(values);
  revalidatePath("/", "layout");
  redirect(`/admin/appearance?saved=${target === "shop" || target === "admin" ? target : "both"}`);
}

export async function saveGateways(formData: FormData) {
  await requireAdmin();
  const active: Record<string, boolean> = {};
  for (const g of GATEWAYS) {
    active[g.id] = formData.get(`gateway_${g.id}`) === "on";
  }
  await saveGatewayStates(active);
  revalidatePath("/", "layout");
  redirect("/admin/payments?saved=1");
}

/* ---------------- Invoicing ---------------- */

async function nextInvoiceNumber(): Promise<string> {
  const count = await prisma.invoice.count();
  return `INV-${String(count + 1).padStart(4, "0")}`;
}

export async function saveInvoiceSettings(formData: FormData) {
  await requireAdmin();
  const g = (k: string) => String(formData.get(k) ?? "");
  await updateSettings({
    invoiceCompanyName: g("invoiceCompanyName"),
    invoiceRegNo: g("invoiceRegNo"),
    invoiceVatNo: g("invoiceVatNo"),
    invoiceCompanyAddress: g("invoiceCompanyAddress"),
    invoiceCompanyEmail: g("invoiceCompanyEmail"),
    invoiceCompanyPhone: g("invoiceCompanyPhone"),
    invoiceBankName: g("invoiceBankName"),
    invoiceBankAccountName: g("invoiceBankAccountName"),
    invoiceBankAccountNumber: g("invoiceBankAccountNumber"),
    invoiceBankBranchCode: g("invoiceBankBranchCode"),
    invoiceBankAccountType: g("invoiceBankAccountType"),
    invoiceDefaultNotes: g("invoiceDefaultNotes"),
    invoiceDefaultTaxRate: String(parseInt(g("invoiceDefaultTaxRate"), 10) || 0),
    invoiceDefaultPaymentTerms: g("invoiceDefaultPaymentTerms") || "Due on receipt",
  });
  redirect("/admin/invoices?settings=1");
}

export async function createInvoice(formData: FormData) {
  await requireAdmin();
  const g = (k: string) => String(formData.get(k) ?? "").trim();
  const lines = parseLines(g("items"));
  if (!g("customerName") || !g("customerEmail") || !lines.length) {
    redirect("/admin/invoices/new?error=1");
  }
  const taxRate = parseInt(g("taxRate"), 10) || 0;
  const { subtotal, taxAmount, total } = computeTotals(lines, taxRate);

  const settings = await getSettings();
  const number = await nextInvoiceNumber();
  const dueRaw = g("dueDate");

  const inv = await prisma.invoice.create({
    data: {
      number,
      customerName: g("customerName"),
      customerEmail: g("customerEmail"),
      customerAddress: g("customerAddress") || null,
      status: "unpaid",
      issueDate: g("issueDate") ? new Date(g("issueDate")) : new Date(),
      dueDate: dueRaw ? new Date(dueRaw) : null,
      paymentTerms: g("paymentTerms") || null,
      items: JSON.stringify(lines),
      subtotal,
      taxRate,
      taxAmount,
      total,
      notes: g("notes") || null,
      companyDetails: JSON.stringify(companyFromSettings(settings)),
      bankDetails: JSON.stringify(bankFromSettings(settings)),
    },
  });

  // Remember this customer for future invoices
  await prisma.customer
    .upsert({
      where: { email: g("customerEmail") },
      create: {
        email: g("customerEmail"),
        name: g("customerName") || null,
        address: g("customerAddress") || null,
      },
      update: {
        name: g("customerName") || undefined,
        ...(g("customerAddress") ? { address: g("customerAddress") } : {}),
      },
    })
    .catch(() => {});

  revalidatePath("/admin/invoices");
  redirect(`/admin/invoices/${inv.id}`);
}

export async function setInvoiceStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) === "paid" ? "paid" : "unpaid";
  await prisma.invoice.update({ where: { id }, data: { status } });
  revalidatePath(`/admin/invoices/${id}`);
  revalidatePath("/admin/invoices");
}

export async function deleteInvoice(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.invoice.delete({ where: { id } });
  revalidatePath("/admin/invoices");
  redirect("/admin/invoices");
}

export async function sendInvoice(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const { sendInvoiceEmail } = await import("@/lib/email");
  const ok = await sendInvoiceEmail(id);
  revalidatePath(`/admin/invoices/${id}`);
  redirect(`/admin/invoices/${id}?${ok ? "sent=1" : "senterror=1"}`);
}

/* ---------------- Wholesale quotations ---------------- */

async function nextQuotationNumber(): Promise<string> {
  const count = await prisma.quotation.count();
  return `WQ-${String(count + 1).padStart(4, "0")}`;
}

export async function saveWholesaleSettings(formData: FormData) {
  await requireAdmin();
  const g = (k: string) => String(formData.get(k) ?? "");
  const posInt = (k: string, fallback: number) => {
    const n = parseInt(g(k), 10);
    return String(Number.isFinite(n) && n > 0 ? n : fallback);
  };
  const pct = (k: string) => {
    const n = parseInt(g(k), 10);
    return String(Math.min(100, Math.max(0, Number.isFinite(n) ? n : 0)));
  };
  await updateSettings({
    wholesaleTier1Max: posInt("wholesaleTier1Max", 50),
    wholesaleTier1Pct: pct("wholesaleTier1Pct"),
    wholesaleTier2Max: posInt("wholesaleTier2Max", 100),
    wholesaleTier2Pct: pct("wholesaleTier2Pct"),
    wholesaleTier3Pct: pct("wholesaleTier3Pct"),
    wholesaleValidityDays: posInt("wholesaleValidityDays", 30),
    wholesaleRrpMarginPct: pct("wholesaleRrpMarginPct"),
    wholesaleIntro: g("wholesaleIntro"),
  });
  redirect("/admin/wholesale?settings=1");
}

export async function createQuotation(formData: FormData) {
  await requireAdmin();
  const g = (k: string) => String(formData.get(k) ?? "").trim();
  const lines = parseQuoteLines(g("items"));
  if (!g("customerName") || !g("customerEmail") || !lines.length) {
    redirect("/admin/wholesale/new?error=1");
  }
  const subtotal = quoteSubtotal(lines);
  const settings = await getSettings();
  const tiers = tiersFromSettings(settings);
  const number = await nextQuotationNumber();

  const bonusBuyQty = Math.max(0, parseInt(g("bonusBuyQty"), 10) || 0);
  const bonusFreeQty = Math.max(0, parseInt(g("bonusFreeQty"), 10) || 0);
  const bonusActive = bonusBuyQty > 0 && bonusFreeQty > 0;

  const issueDate = g("issueDate") ? new Date(g("issueDate")) : new Date();
  let validUntil: Date | null = g("validUntil") ? new Date(g("validUntil")) : null;
  if (!validUntil) {
    const days = parseInt(settings.wholesaleValidityDays, 10) || 0;
    if (days > 0) {
      validUntil = new Date(issueDate);
      validUntil.setDate(validUntil.getDate() + days);
    }
  }

  const quote = await prisma.quotation.create({
    data: {
      number,
      customerName: g("customerName"),
      customerCompany: g("customerCompany") || null,
      customerEmail: g("customerEmail"),
      customerAddress: g("customerAddress") || null,
      status: "draft",
      issueDate,
      validUntil,
      items: JSON.stringify(lines),
      subtotal,
      bonusBuyQty: bonusActive ? bonusBuyQty : null,
      bonusFreeQty: bonusActive ? bonusFreeQty : null,
      companyDetails: JSON.stringify(wholesaleCompanyFromSettings(settings)),
      tierTable: JSON.stringify(tiers),
      notes: g("notes") || settings.wholesaleIntro || null,
    },
  });

  // Remember this customer for future quotations / invoices
  await prisma.customer
    .upsert({
      where: { email: g("customerEmail") },
      create: {
        email: g("customerEmail"),
        name: g("customerName") || null,
        address: g("customerAddress") || null,
      },
      update: {
        name: g("customerName") || undefined,
        ...(g("customerAddress") ? { address: g("customerAddress") } : {}),
      },
    })
    .catch(() => {});

  revalidatePath("/admin/wholesale");
  redirect(`/admin/wholesale/${quote.id}`);
}

export async function setQuotationStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const raw = String(formData.get("status"));
  const status = ["draft", "sent", "accepted", "declined"].includes(raw) ? raw : "draft";
  await prisma.quotation.update({ where: { id }, data: { status } });
  revalidatePath(`/admin/wholesale/${id}`);
  revalidatePath("/admin/wholesale");
}

export async function deleteQuotation(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.quotation.delete({ where: { id } });
  revalidatePath("/admin/wholesale");
  redirect("/admin/wholesale");
}

export async function sendQuotation(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const { sendQuotationEmail } = await import("@/lib/email");
  const ok = await sendQuotationEmail(id);
  revalidatePath(`/admin/wholesale/${id}`);
  redirect(`/admin/wholesale/${id}?${ok ? "sent=1" : "senterror=1"}`);
}

/* ---------------- Product "Important" notice ---------------- */

export async function saveProductNote(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const product = await prisma.product.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!product) redirect("/admin/products");
  if (formData.get("reset") === "on") {
    await clearProductNoteOverride(product.id);
  } else {
    const { productDisclaimer } = await getSettings();
    await saveProductNoteOverride(product.id, {
      statement: String(formData.get("noteStatement") ?? ""),
      warning: String(formData.get("noteWarning") ?? ""),
    }, importantNote(product.slug, productDisclaimer));
  }
  revalidatePath(`/products/${product.slug}`);
  revalidatePath(`/admin/products/${product.id}`);
  redirect(`/admin/products/${product.id}?noteSaved=1`);
}

/* ---------------- Takealot reviews ---------------- */

export async function importTakealotReviews() {
  await requireAdmin();
  const { importTakealotSeed } = await import("@/lib/takealot-reviews");
  const r = await importTakealotSeed();
  revalidatePath("/admin/takealot-reviews");
  const q = new URLSearchParams({ added: String(r.added), shown: String(r.shown), held: String(r.held), missing: r.missing.join(",") });
  redirect(`/admin/takealot-reviews?${q}`);
}

export async function setTakealotReviewVisibility(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const visible = formData.get("visible") === "1";
  // A review flagged for health wording is only shown after the admin ticks that they checked it
  const confirmed = formData.get("confirmed") === "1";
  const row = id ? await prisma.takealotReview.findUnique({ where: { id }, select: { flagged: true } }) : null;
  if (!row) return;
  if (visible && row.flagged && !confirmed) return;
  await prisma.takealotReview.update({ where: { id }, data: { visible } });
  revalidatePath("/admin/takealot-reviews");
  revalidatePath("/products/[slug]", "page");
}

export async function addTakealotReview(formData: FormData) {
  await requireAdmin();
  const { looksLikeHealthClaim } = await import("@/lib/takealot-reviews");
  const productId = String(formData.get("productId") ?? "");
  const body = String(formData.get("body") ?? "").trim().slice(0, 2000);
  const rating = Math.min(5, Math.max(1, parseInt(String(formData.get("rating") ?? "5"), 10) || 5));
  const reviewedOn = String(formData.get("reviewedOn") ?? "").trim().slice(0, 40) || null;
  if (!productId || !body) redirect("/admin/takealot-reviews?error=1");
  const flagged = looksLikeHealthClaim(body);
  await prisma.takealotReview.create({ data: { productId, body, rating, reviewedOn, flagged, visible: !flagged } });
  revalidatePath("/admin/takealot-reviews");
  revalidatePath("/products/[slug]", "page");
  redirect(`/admin/takealot-reviews?manual=${flagged ? "held" : "shown"}`);
}

export async function deleteTakealotReview(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.takealotReview.delete({ where: { id } });
  revalidatePath("/admin/takealot-reviews");
  revalidatePath("/products/[slug]", "page");
}

/** Show every 5-star Takealot review (including ones held for health wording). The admin confirms first. */
export async function showTopRatedTakealotReviews() {
  await requireAdmin();
  const r = await prisma.takealotReview.updateMany({ where: { rating: 5, visible: false }, data: { visible: true } });
  revalidatePath("/admin/takealot-reviews");
  revalidatePath("/products/[slug]", "page");
  redirect(`/admin/takealot-reviews?topshown=${r.count}`);
}
