import { prisma } from "@/lib/prisma";

export type SiteSettings = {
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  contactHours: string;
  announcement: string;
  // Shipping amounts stored in cents (ZAR)
  shippingFlat: string;
  freeShippingThreshold: string;

  // ---- Front Shop: homepage hero (editable in admin) ----
  heroBadge: string;
  heroHeading: string;
  heroSubheading: string;
  heroPrimaryLabel: string;
  heroPrimaryLink: string;
  heroSecondaryLabel: string;
  heroSecondaryLink: string;
  heroImage: string;
  // Feature strip (4 cards)
  feat1Title: string; feat1Text: string;
  feat2Title: string; feat2Text: string;
  feat3Title: string; feat3Text: string;
  feat4Title: string; feat4Text: string;
  // "Research, Quality & Trust" section
  rqtHeading: string;
  rqtBody: string; // paragraphs separated by a blank line
  rqtButtonLabel: string;
  rqtButtonLink: string;
  rqtStat1Key: string; rqtStat1Val: string;
  rqtStat2Key: string; rqtStat2Val: string;
  rqtStat3Key: string; rqtStat3Val: string;
  // Bottom CTA banner
  ctaHeading: string;
  ctaSubheading: string;
  ctaButtonLabel: string;
  ctaButtonLink: string;
  // Promo / advertising image banner (between value props and the trust section)
  promoBannerEnabled: string; // "1" | "0"
  promoBannerImage: string;
  promoBannerLink: string;
  // Colourful card shown beside the promo image
  promoCardTitle: string;
  promoCardText: string;
  promoCardButtonLabel: string;
  promoCardButtonLink: string;

  // ---- "New Release" swipeable product cards ----
  newReleaseEnabled: string; // "1" | "0"
  newReleaseHeading: string;
  newReleaseCards: string; // JSON array of { image, title, text, buttonLabel, buttonLink }

  // ---- "Meet our new range" swipeable product carousel (above best sellers) ----
  newRangeEnabled: string; // "1" | "0"
  newRangeHeading: string;
  newRangeItems: string; // JSON array of { productId, promo, was } (promo/was in cents; display-only)

  // ---- Homepage hero cards (left / centre / right product choice) ----
  heroCards: string; // JSON { left?, centre?, right? } of { productId, title?, image?, link? }; "" = built-in choice

  // ---- Appearance: storefront colour theme ----
  themePreset: string; // a THEME_PRESETS id, or "custom"
  themeCustom: string; // JSON ThemeColors when themePreset is "custom"
  adminThemePreset: string; // "" = same as the shop, else a preset id or "custom"
  adminThemeCustom: string;

  // ---- Homepage ("Rewards Garden") ----
  homeTagline: string; // handwritten line under the greeting
  homeSlidesHeading: string;
  homeSlideRewards: string; // "1" | "0"
  homeSlideOffer: string;
  homeSlideArticle: string;
  homeShowJourney: string;
  homeShowRoutine: string;
  homeShowPopular: string;
  homePopularHeading: string;
  homeRewardsPhoto: string; // photo on the rewards slide

  // ---- Floating marquee banner ----
  marqueeEnabled: string; // "1" | "0"
  marqueeText: string;
  marqueeSpeed: string; // seconds per loop

  // ---- Invoicing: our business + banking details ----
  invoiceCompanyName: string;
  invoiceRegNo: string;
  invoiceVatNo: string;
  invoiceCompanyAddress: string;
  invoiceCompanyEmail: string;
  invoiceCompanyPhone: string;
  invoiceBankName: string;
  invoiceBankAccountName: string;
  invoiceBankAccountNumber: string;
  invoiceBankBranchCode: string;
  invoiceBankAccountType: string;
  invoiceDefaultNotes: string;
  invoiceDefaultTaxRate: string; // percent, e.g. "15"
  invoiceDefaultPaymentTerms: string; // e.g. "Due on receipt", "Net 30 days"

  // ---- Wholesale quotations: quantity → discount tiers ----
  // Discount is applied to each product's wholesale base unit cost.
  wholesaleTier1Max: string; // top of tier 1 (e.g. "50")
  wholesaleTier1Pct: string; // discount % for 1..tier1Max
  wholesaleTier2Max: string; // top of tier 2 (e.g. "100")
  wholesaleTier2Pct: string; // discount % for tier1Max+1..tier2Max
  wholesaleTier3Pct: string; // discount % for tier2Max+1 and above
  wholesaleValidityDays: string; // quote validity window in days
  wholesaleIntro: string; // intro blurb shown on the quotation
  wholesaleRrpMarginPct: string; // RRP sits this % below the online platform selling price (ex. delivery)

  // ---- Legal & compliance ----
  legalInfoOfficer: string; // POPIA Information Officer (name / role)
  productDisclaimer: string; // health-product disclaimer shown on every product page

  // ---- Automated wellness newsletter ----
  newsletterAutoEnabled: string; // "1" | "0"
  newsletterDays: string; // comma-separated weekdays, 0 = Sunday … 6 = Saturday (e.g. "2,5" = Tue & Fri)
  newsletterHour: string; // hour of day (South African time) to send, "0"–"23"

  // ---- Customer reminders ----
  refillRemindersEnabled: string; // "1" | "0"
  refillDefaultDays: string; // how long one unit lasts when a product doesn't say
  cartRemindersEnabled: string; // "1" | "0"
  paymentRemindersEnabled: string; // "1" | "0"
};

export const DEFAULT_SETTINGS: SiteSettings = {
  contactPhone: "+27 (0)11 000 0000",
  contactEmail: "info@greengenepharma.co.za",
  contactAddress: "Johannesburg, South Africa",
  contactHours: "Mon–Fri: 8am – 6pm · Sat: 8am – 1pm",
  announcement: "Welcome to GreenGene Pharma · Empower Your Wellness, Live Better",
  shippingFlat: "6500",
  freeShippingThreshold: "75000",

  heroBadge: "Research · Quality · Trust",
  heroHeading: "Empower Your Wellness, Live Better.",
  heroSubheading:
    "Empowering your journey to holistic well-being with our premium natural health solutions.",
  heroPrimaryLabel: "Shop all products",
  heroPrimaryLink: "/products",
  heroSecondaryLabel: "View promotions",
  heroSecondaryLink: "/promotions",
  heroImage: "",
  feat1Title: "100% Natural", feat1Text: "Premium plant-based formulas",
  feat2Title: "SAHPRA-Approved Facility", feat2Text: "Manufactured to high standards",
  feat3Title: "Research-Backed", feat3Text: "Clinically studied ingredients",
  feat4Title: "Fast Delivery", feat4Text: "Across South Africa",
  rqtHeading: "Research, Quality & Trust",
  rqtBody:
    "GreenGene products are thoughtfully developed by a team of expert researchers, utilising the highest-quality ingredients and showcasing unique, innovative formulations. Each product is backed by rigorous science and research, setting us apart from the rest.\n\nWhat sets us apart is our transparency — our ingredients are fully disclosed with precise dosages clearly stated, and every product is manufactured in a SAHPRA-approved facility under ethical practices.",
  rqtButtonLabel: "Explore our range",
  rqtButtonLink: "/products",
  rqtStat1Key: "100%", rqtStat1Val: "Natural ingredients",
  rqtStat2Key: "Full", rqtStat2Val: "Dosage transparency",
  rqtStat3Key: "SAHPRA", rqtStat3Val: "Approved facility",
  ctaHeading: "Free shipping on orders R1000 and above",
  ctaSubheading: "Stock up and we'll cover the delivery.",
  ctaButtonLabel: "Start shopping",
  ctaButtonLink: "/products",
  promoBannerEnabled: "0",
  promoBannerImage: "",
  promoBannerLink: "",
  promoCardTitle: "Discover our full range",
  promoCardText:
    "Browse our complete collection of premium, research-backed natural health products — all fully dosage-transparent.",
  promoCardButtonLabel: "Shop all products",
  promoCardButtonLink: "/products",

  newReleaseEnabled: "0",
  newReleaseHeading: "New Release",
  newReleaseCards: "[]",

  newRangeEnabled: "0",
  newRangeHeading: "Meet our new range",
  newRangeItems: "[]",

  heroCards: "",

  marqueeEnabled: "0",
  marqueeText: "🎉 Free shipping on orders over R1000 · Use code WELCOME10 for 10% off your first order",
  marqueeSpeed: "30",

  invoiceCompanyName: "GreenGene Pharma",
  invoiceRegNo: "",
  invoiceVatNo: "",
  invoiceCompanyAddress: "Duncan Drive, Westville, 3629, South Africa",
  invoiceCompanyEmail: "info@greengenepharma.co.za",
  invoiceCompanyPhone: "",
  invoiceBankName: "",
  invoiceBankAccountName: "GreenGene Pharma",
  invoiceBankAccountNumber: "",
  invoiceBankBranchCode: "",
  invoiceBankAccountType: "Current / Cheque",
  invoiceDefaultNotes: "Thank you for your business. Please use the invoice number as your payment reference.",
  invoiceDefaultTaxRate: "0",
  invoiceDefaultPaymentTerms: "Due on receipt",

  wholesaleTier1Max: "50",
  wholesaleTier1Pct: "10",
  wholesaleTier2Max: "100",
  wholesaleTier2Pct: "15",
  wholesaleTier3Pct: "30",
  wholesaleValidityDays: "30",
  wholesaleIntro:
    "Thank you for your interest in reselling GreenGene Pharma products. Our wholesale pricing rewards larger orders — the more units you order, the lower your per-unit cost. Review the tiers below to choose the volume that works best for your business.",
  wholesaleRrpMarginPct: "20",

  legalInfoOfficer: "",
  productDisclaimer:
    "This unregistered medicine has not been evaluated by the SAHPRA for its quality, safety or intended use. It is not intended to diagnose, treat, cure or prevent any disease. Do not exceed the recommended dose. Consult your healthcare practitioner before use if you are pregnant or breastfeeding, taking medication or have a medical condition. Keep out of reach of children.",

  newsletterAutoEnabled: "0",
  newsletterDays: "2,5",
  newsletterHour: "8",

  themePreset: "evergreen",
  themeCustom: "",
  adminThemePreset: "",
  adminThemeCustom: "",
  homeTagline: "your path to healthy living",
  homeSlidesHeading: "For you this week",
  homeSlideRewards: "1",
  homeSlideOffer: "1",
  homeSlideArticle: "1",
  homeShowJourney: "1",
  homeShowRoutine: "1",
  homeShowPopular: "1",
  homePopularHeading: "Popular right now",
  homeRewardsPhoto: "/img/rewards-photo.webp",
  refillRemindersEnabled: "1",
  refillDefaultDays: "30",
  cartRemindersEnabled: "1",
  paymentRemindersEnabled: "1",
};

/** Parse shipping settings into cents numbers for calculations. */
export async function getShippingConfig(): Promise<{ flat: number; threshold: number }> {
  const s = await getSettings();
  return {
    flat: parseInt(s.shippingFlat, 10) || 0,
    threshold: parseInt(s.freeShippingThreshold, 10) || 0,
  };
}

export async function getSettings(): Promise<SiteSettings> {
  try {
    const rows = await prisma.setting.findMany();
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return { ...DEFAULT_SETTINGS, ...map } as SiteSettings;
  } catch {
    // DB unavailable (e.g. during build prerender) — fall back to defaults
    return DEFAULT_SETTINGS;
  }
}

export async function updateSettings(values: Partial<SiteSettings>): Promise<void> {
  await Promise.all(
    Object.entries(values).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: { key, value: String(value) },
        update: { value: String(value) },
      })
    )
  );
}
