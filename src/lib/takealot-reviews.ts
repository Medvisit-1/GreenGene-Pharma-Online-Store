import { prisma } from "@/lib/prisma";
import seed from "@/data/takealot-reviews.json";

/**
 * Wording that reads as a health or results claim (symptoms, conditions, body changes,
 * "it works"). Supplement testimonials count as the store's own claims, so a review that
 * matches is stored but kept hidden until a person has checked it.
 */
const HEALTH_WORDS = new RegExp(
  [
    "menopaus", "perimenopaus", "hot (flush|flash)", "flush", "flash", "sweat", "hormon", "period", "cycle", "pcos",
    "acne", "skin", "hair", "bloat", "mood", "sleep", "libido", "weight", "waist", "fat", "crav", "appetite", "sugar",
    "energ", "tired", "lethargi", "fatigue", "symptom", "brain fog", "foggy", "pms", "headache", "nause", "cure", "heal",
    "relief", "relieve", "help", "work", "effective", "result", "difference", "change", "improv", "better", "reduc",
    "prescri", "medic", "doctor", "side effect", "fertil", "pregnan", "anxi", "depress", "mental", "stress", "lost ",
    "kg", "cm", "halaal", "halal", "natural", "regulat", "balanc", "breast", "dry", "acid", "wonders", "miracle", "life ?saver", "capsule", "dose", "per day",
  ].join("|"),
  "i",
);

export function looksLikeHealthClaim(text: string): boolean {
  // Too short to say anything real ("good", "....") also stays hidden
  if (text.replace(/[^a-z]/gi, "").length < 20) return true;
  return HEALTH_WORDS.test(text);
}

type SeedRow = { ref: string; product: "estrogene" | "estrolean"; rating: number; body: string; date: string; helpful: number };

/** The two products that are listed on Takealot, matched by name. */
async function findProductIds() {
  const find = async (word: string) =>
    (await prisma.product.findFirst({ where: { name: { contains: word, mode: "insensitive" }, isCombo: false }, select: { id: true } }))?.id;
  return { estrogene: await find("estrogene"), estrolean: await find("estrolean") };
}

/** Copy in the Takealot reviews we collected (4 and 5 stars). Safe to run again: existing ones are skipped. */
export async function importTakealotSeed(): Promise<{ added: number; shown: number; held: number; missing: string[] }> {
  const ids = await findProductIds();
  const missing = (["estrogene", "estrolean"] as const).filter((k) => !ids[k]);
  let added = 0, shown = 0, held = 0;
  for (const r of seed as SeedRow[]) {
    const productId = ids[r.product];
    if (!productId) continue;
    const flagged = looksLikeHealthClaim(r.body);
    try {
      await prisma.takealotReview.create({
        data: { productId, ref: r.ref, rating: r.rating, body: r.body, reviewedOn: r.date, helpful: r.helpful, flagged, visible: !flagged },
      });
      added++;
      if (flagged) held++; else shown++;
    } catch {
      // already imported (unique ref)
    }
  }
  return { added, shown, held, missing };
}

/** Top-rated visible Takealot reviews for a product page. */
export async function topTakealotReviews(productId: string, limit = 8) {
  try {
    return await prisma.takealotReview.findMany({
      where: { productId, visible: true },
      orderBy: [{ rating: "desc" }, { helpful: "desc" }, { createdAt: "desc" }],
      take: limit,
    });
  } catch {
    return []; // table not there yet / database unavailable: just hide the block
  }
}
