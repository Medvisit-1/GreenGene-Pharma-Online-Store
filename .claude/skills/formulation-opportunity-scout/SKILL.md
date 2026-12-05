---
name: formulation-opportunity-scout
description: Research a market need or wellness topic (e.g. PCOS, sleep, energy, gut health) for GreenGene Pharma, check demand and competitors in South Africa, then propose a low-cost capsule formulation using ingredients sold by our suppliers (7Foods, Natures Secrets, Essentially Natural), with per-bottle costing, margin, a 50-bottle ingredient sheet and a compliance flag list. Use when Adham asks for new product ideas, "what should we make for X", market gaps, or a formulation brief.
---

# Formulation Opportunity Scout (GreenGene Pharma)

Goal: find needs that are **in high demand**, find a **cheap-to-make** capsule formula from our
existing suppliers, and hand Adham a one-page brief he can act on. All product wording must be
**claim-free** and flagged for SAHPRA-style review (see Compliance).

> **Cloud / phone sessions:** the `G:\My Drive\...` paths below only exist on Adham's laptop. In a
> cloud session, find the same files with the Google Drive connector (search the "GreenGene Pharma"
> folder), and treat `references/...` paths as relative to this skill's folder. The PowerShell/python
> notes in `references/suppliers.md` apply to the laptop only.

## Inputs
- A topic or need (e.g. "PCOS"). If none is given, scout 3-5 candidate needs first and rank them.
- Optional: target price, pack size (default 60 caps, 2/serving; or 90 caps, 3/serving), audience.

## Workflow (follow in order, show a short plan first if the job is large)
1. **Context check.** Read `G:\My Drive\GreenGene Pharma\CLAUDE.md` for the current range and costs.
   Existing: EstroGene, EstroLean, AnaboLean, ManGene, Lion's Mane Plus, Soul (+ pipeline ideas).
   Note overlap so we don't cannibalise a current product; consider a line extension instead.
2. **Demand research** (WebSearch, standard mode; use extended only if results are thin). Look for:
   South African signals first (Takealot, Dis-Chem, Clicks, Faithful to Nature, Health Connection,
   local blogs/forums/Facebook groups), then global (Amazon bestsellers, trends, review themes).
   Capture: how many credible products exist, price band, review count/ratings, common
   complaints (taste, size of capsule, price, no effect, side effects), rising vs fading interest.
   Score **Demand 1-5**. Cite every source with a URL and say what is inferred vs found.
3. **Competitor gap analysis.** Table of 3-6 top products: name, key ingredients and doses,
   pack/price, rating. Identify the gap (cheaper, better dose, cleaner label, missing ingredient,
   better format).
4. **Ingredient shortlist.** Pick ingredients with published human research for the *wellness
   angle*. Then check availability and price in `references/suppliers.md`:
   - Prefer ingredients we can buy as raw powder at **<= ~R600/kg** (cheap) from a listed supplier.
   - Extracts/standardised ingredients over ~R1,500/kg need a strong reason.
   - If an ingredient is not on any supplier list, mark it **"source needed"** and give a
     substitute that is listed. Never invent a price.
   - Prices change: re-read the live files before costing (paths in suppliers.md); if the
     reference table disagrees, the source file wins and the table should be updated.
5. **Draft formulation.** Doses per capsule and per serving, inside commonly used published
   ranges. Keep capsule fill realistic: size 00 holds roughly 500-700 mg of powder; stay <= ~1,200 mg
   per 2-capsule serving unless extracts are used. List Other ingredients (e.g. magnesium stearate).
   **Format-fit check:** if the market-leading ingredient is normally dosed in grams per serving
   (e.g. inositol 2-4 g, collagen, creatine, psyllium), capsules are a poor fit (needs 4-8+ caps).
   Say so, and offer alternatives: a capsule "companion" formula without it, a powder/sachet, or a
   reduced-dose version flagged as weaker than competitors.
6. **Costing** (formulas):
   - grams per bottle = mg per serving x servings per bottle / 1000
   - ingredient cost per bottle = sum(grams x price per kg / 1000), use the cheapest supplier and
     the **inc-VAT** price consistently (state which)
   - add manufacturing + labels: **R60/bottle default** (from ManGene sheet; confirm current quote)
   - total cost, then margin vs wholesale (R225 / R150 tiers) and suggested retail
   - Target: total cost <= ~R95 for the R225 wholesale tier (>= ~55% gross margin at wholesale tier 1-50,
     lower for bigger tiers; show all three tiers). Add 5-10% waste/overage.
7. **Opportunity score** (show the working): Demand(1-5) x Margin(1-5) x Sourcing ease(1-5) x
   Low-competition(1-5), then subtract a Compliance-risk penalty (0-3). Rank if several ideas.
8. **Compliance pass** (mandatory, see below) and a **Risks / unknowns** list.
9. **Deliver** using `references/output-template.md`: one-page brief + 50-bottle ingredient sheet
   in the style of our manufacturing templates. Offer to save it to the product's Drive folder
   (new folder only after asking; never overwrite or delete files).

## Compliance rules (Adham's rule #5 - do not skip)
- **No medical claims.** Never write "treats/cures/relieves/reverses/fixes [condition]" for any
  product text. Use only support-type wording ("supports hormonal balance", "supports healthy
  metabolism"), and even that is flagged for review. Conditions (e.g. PCOS) may appear in the
  internal market research section only, labelled "internal - not for labels/ads".
- Flag for SAHPRA-style / Medicines Act review: any condition-linked wording, any ingredient that
  may be scheduled or restricted, novel ingredients, and anything marketed to pregnant, breastfeeding
  or medicated people. Remind that our products are filed as non-registered complementary medicines
  (see the ZA Declaration of Compliance in the Drive folder).
- **Safety flag list** (add to brief when relevant, with "check interactions" wording, not advice):
  pregnancy/breastfeeding; hormone-sensitive conditions and hormonal medication (vitex, black
  cohosh, red clover, fenugreek, shatavari, maca); liver (black cohosh, green tea extract, high
  turmeric); blood pressure/potassium and diuretics (liquorice); diabetes medication (berberine,
  gymnema, cinnamon, fenugreek, bitter gourd); blood thinners (ginkgo, turmeric, ginger);
  thyroid (ashwagandha); antidepressants/many drugs (St John's Wort); sedatives (valerian,
  passionflower); surgery.
- Do not give dosing or medical advice to end users; say "consult a healthcare professional".
- Do not copy competitor label text or claims; do not cite studies as proof of product efficacy.

## Output standards
- Be honest about confidence: label each demand/price fact **Found (URL)**, **Supplier file**,
  or **Estimate**. Say plainly when a supplier price list lacks an ingredient.
- Show costing as a small table so Adham can change doses and recalc.
- Keep the brief to one page; put the longer research in an appendix only if asked.
- Currency ZAR, South African spelling, VAT 15%.

## Files
- `references/suppliers.md` - ingredient price table + supplier notes + source file paths.
- `references/output-template.md` - brief and ingredient-sheet layout.
