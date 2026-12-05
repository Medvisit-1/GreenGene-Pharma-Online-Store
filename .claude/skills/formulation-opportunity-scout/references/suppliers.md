# Supplier reference (snapshot - source files win)

Prices ZAR per kg, **inc-VAT** unless stated. Snapshot taken 2026-11-08 from the files below.
Always re-read the live source before final costing.

## Source files
- **7Foods (Pty) Ltd** - `G:\My Drive\GreenGene Pharma\7Foods (Pty) Ltd Product Price List 2025 August.xlsx`
  (dated 21 Aug 2025; columns: product | unit price ex-VAT | inc-VAT). Parse the xlsx sharedStrings +
  sheet1 with PowerShell (python is NOT installed; avoid a function named `R` - it aliases Invoke-History).
  Also sells empty capsules (#0/#00 gelatine and HPMC, 1000 qty) and capsule fillers.
  Some rows are placeholders (e.g. Lion's Mane 50% = R1; Fenugreek 60CAP = R0) - ignore those.
- **Natures Secrets** - `G:\My Drive\GreenGene Pharma\NATURES_SECRETS_Price_List_0725_BULK_pdf_250715_165858[1] Copy.pdf`
  (July 2025, 1 kg herbal powders). `pdftotext -layout` scrambles the price column, so prices
  below are **approximate - verify against the PDF** before ordering. Marketed with traditional
  "benefit" text; never reuse that text (claims).
- **Essentially Natural** (essentiallynatural.co.za, SA online supplier of bulk herbs). No price list on file.
  Prices found only via PriceCheck.co.za (undated aggregator) - confirm on their site before use.

## 7Foods (inc-VAT, R/kg unless noted) - from file
| Ingredient | R/kg | Note |
|---|---|---|
| Ashwagandha powder | 517.50 | extract 15:1 = 1,725 |
| Black cohosh powder | 966 | 4:1 extract 1,127 |
| Maca root (yellow) | 874 | black maca 920; extract 1,600 |
| Mucuna pruriens | 402.50 | |
| Shatavari | 661.25 | |
| Gymnema (gurmar) | 396.75 | |
| Cinnamon | 396.75 | |
| Fenugreek | 201.25 | cheap |
| Flaxseed (whole) | 112.70 | |
| Turmeric powder | 331.20 | with black pepper 345 |
| Ginger | 396.75 | |
| Milk thistle | 622.15 | |
| Amla | 494.50 | |
| Neem | 230 | |
| Moringa | 230 | (listing says "multi vitamin") |
| Bacopa / brahmi | 460 | |
| Rhodiola powder | 632.50 | extract 1% = 1,454.75 |
| Liquorice | 575 | |
| Gokshura (tribulus herb) | 460 | PE 45% saponins 1,230.50 |
| Garcinia | 460 | |
| Dandelion root | 782 | |
| Chamomile | 782 | |
| Hibiscus powder | 782 | |
| Valerian root | 862.50 | |
| Passion flower | 747.50 | |
| Echinacea | 1,035 | |
| Ginkgo biloba | 1,035 | |
| Lion's Mane ext 10:1 | 1,552.50 | |
| L-Theanine | 1,955 | |
| Shilajit powder | 2,104.50 | |
| Tongkat ali ext | 3,372-3,582 | |
| Collagen | 661.25 | |
| Magnesium citrate | 345 | bisglycinate 1,265-1,322 |
| Vitamin D3 | 1,035 | check strength/format |
| Spirulina / chlorella | 1,311 / 997 | |
| Pumpkin seed | 308.20 | |
| Green tea ext 40% | 1,035 | liver caution at high dose |

**Not found in the 7Foods file:** myo-inositol, D-chiro-inositol, chasteberry/vitex, berberine,
saw palmetto, spearmint, zinc, chromium, selenium, NAC, biotin. Check Essentially Natural or ask Adham
for other suppliers for these.

## Natures Secrets (R/kg, approximate - verify in PDF)
Ashwagandha ~295 · Brahmi ~150 · Amla ~150 · Neem ~85 · Karela (bitter gourd) ~125 ·
Valerian (Tagara) ~325 · Gokshura ~175 · Liquorice ~175 · Garcinia ~150 · Shilajit ~795 · Guggul ~325.
Other items listed in the PDF (shatavari, mucuna, maca, gymnema, fenugreek, cinnamon, turmeric,
milk thistle, linseed, moringa, jamun) - read the PDF for exact prices; the NS price is often
cheaper than 7Foods for herbal powders, so compare both and use the cheaper.
(Quality/CoA: GreenGene's brand promise is CoA-backed ingredients - confirm NS and 7Foods can supply CoAs.)

## Essentially Natural (via PriceCheck.co.za - unverified)
Saw palmetto powder 1 kg ~R4,339 (expensive) · Passionflower 1 kg ~R929 · Neem 500 g ~R509 ·
Hibiscus 500 g ~R459 · Echinacea 250 g ~R249 · Wilde dagga 1 kg ~R699 · Cancerbush 1 kg ~R799 ·
Buchu 1 kg ~R2,225. Free shipping thresholds around R450-R500 are common. Chasteberry powder
(1 kg and 250 g) is stocked by SA sellers on PriceCheck - confirm whether Essentially Natural is the one and its price.
Essentially Natural is generally pricier than 7Foods/NS for common herbs; best used for ingredients
the other two do not stock (e.g. chasteberry, saw palmetto, some SA botanicals).

## Other costs
- Manufacturing + labels: ~R60/bottle (ManGene sheet; confirm with contract manufacturer).
- Wholesale tiers incl. VAT: R225 / R199 / R175 (premium lines), R150 / R140 / R130 (value lines).
- Empty capsules and fillers are separate (7Foods) if raws are filled in-house; normally the
  manufacturer's price covers capsules.
