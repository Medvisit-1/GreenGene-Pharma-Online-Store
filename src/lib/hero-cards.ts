/**
 * Homepage hero: which products sit in the centre / left / right cards.
 * Stored as JSON in the existing `heroCards` setting (no database schema change).
 * Everything here is optional: a missing or unusable slot falls back to the built-in choice.
 */
export type HeroSlot = {
  productId: string;
  title?: string; // overrides the name shown on the card
  image?: string; // overrides the picture (a local /uploads path, /... path or https URL)
  link?: string; // overrides where the card goes (/path or https URL)
};
export type HeroCards = { centre?: HeroSlot; left?: HeroSlot; right?: HeroSlot };
export const HERO_SLOTS = ["left", "centre", "right"] as const;
export type HeroSlotKey = (typeof HERO_SLOTS)[number];

/** Only same-site paths or https URLs; anything else (javascript:, data:, //host) is dropped. */
export function cleanUrl(v: unknown): string {
  const s = String(v ?? "").trim();
  if (!s || s.length > 500 || /[\s<>"']/.test(s)) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}

function slot(raw: unknown): HeroSlot | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const productId = String(r.productId ?? "").trim();
  if (!productId) return undefined;
  const out: HeroSlot = { productId };
  const title = String(r.title ?? "").trim().slice(0, 60);
  const image = cleanUrl(r.image);
  const link = cleanUrl(r.link);
  if (title) out.title = title;
  if (image) out.image = image;
  if (link) out.link = link;
  return out;
}

/** Safely parse the stored JSON (never throws). */
export function parseHeroCards(json: string | undefined | null): HeroCards {
  if (!json) return {};
  try {
    const raw = JSON.parse(json);
    if (!raw || typeof raw !== "object") return {};
    const out: HeroCards = {};
    for (const k of HERO_SLOTS) {
      const s = slot((raw as Record<string, unknown>)[k]);
      if (s) out[k] = s;
    }
    return out;
  } catch {
    return {};
  }
}
