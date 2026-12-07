// Loads the collected Takealot reviews into the store ONCE (marker in the Setting table), at server start.
// Additive only: it never deletes or edits anything, and never runs twice, so hiding/deleting a review sticks.
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";

const MARKER = "takealot_reviews_loaded_v1";
const prisma = new PrismaClient();
try {
  if (await prisma.setting.findUnique({ where: { key: MARKER } })) {
    console.log("[takealot] already loaded, skipping");
  } else {
    const seed = JSON.parse(readFileSync(new URL("../src/data/takealot-reviews.json", import.meta.url), "utf8"));
    const find = async (w) =>
      (await prisma.product.findFirst({ where: { name: { contains: w, mode: "insensitive" }, isCombo: false }, select: { id: true } }))?.id;
    const ids = { estrogene: await find("estrogene"), estrolean: await find("estrolean") };
    let added = 0;
    for (const r of seed) {
      const productId = ids[r.product];
      if (!productId) continue;
      try {
        await prisma.takealotReview.create({
          data: { productId, ref: r.ref, rating: r.rating, body: r.body, reviewedOn: r.date, helpful: r.helpful, flagged: false, visible: r.rating === 5 },
        });
        added++;
      } catch {
        /* already there */
      }
    }
    if (ids.estrogene || ids.estrolean) await prisma.setting.upsert({ where: { key: MARKER }, update: { value: String(added) }, create: { key: MARKER, value: String(added) } });
    console.log(`[takealot] loaded ${added} reviews`);
  }
} catch (e) {
  console.error("[takealot] load skipped:", e?.message ?? e);
} finally {
  await prisma.$disconnect();
}
