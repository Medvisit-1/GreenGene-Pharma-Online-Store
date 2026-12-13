export type NewRangeItem = {
  productId: string;
  promo: number; // cents, display-only
  was: number; // cents, display-only ("instead of")
};

/** Safely parse the JSON stored in the `newRangeItems` setting. */
export function parseNewRangeItems(json: string | undefined | null): NewRangeItem[] {
  if (!json) return [];
  try {
    const raw = JSON.parse(json);
    if (!Array.isArray(raw)) return [];
    return raw
      .map((c) => ({
        productId: String(c?.productId ?? ""),
        promo: Math.max(0, Math.round(Number(c?.promo) || 0)),
        was: Math.max(0, Math.round(Number(c?.was) || 0)),
      }))
      .filter((c) => c.productId);
  } catch {
    return [];
  }
}
