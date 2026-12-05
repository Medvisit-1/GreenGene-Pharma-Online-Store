---
name: product-costing
description: GreenGene Pharma product costing and Takealot profit maths - cost per bottle, VAT handling, ingredient price lists, Takealot fee breakdown, courier per bottle. Use when Adham asks what a product costs to make, its margin or profit, Takealot profit, or when changing costing logic in GeneFlow.
---

# GreenGene product costing

## Cost to make (per bottle)
```
ingredients (ex VAT)
+ R60 manufacturing   (includes labelling and capsules)
+ other packaging     (optional, default R0)
= cost to make ex VAT
+ 15% VAT             (shown for cost incl. VAT)
```
- Ingredient cost = sum over recipe of (dose per bottle x price per kg / 1000 g).
- Supplier prices that **include VAT** (e.g. 7 Foods lists) are divided by 1.15 first, so all ingredient costs are ex VAT.
- **Saved system prices win.** An uploaded price list only fills ingredients that have no saved price; never overwrite a saved price without Adham's OK.
- Don't fill doubtful prices; mark them `[confirm with supplier/Adham]`. Flag duplicates (e.g. Arginine vs L-Arginine).

## Takealot profit per bottle (order of lines)
1. Selling price incl. VAT (current listing price)
2. minus VAT (price / 1.15 x 0.15)
3. minus success fee
4. minus fulfilment fee
5. minus courier (per bottle, from Bob Go charges; Adham's own charges first, else typical single-bottle charges)
6. minus other fees
7. optional: storage, subscription, ads (only if switched on)
8. minus cost to make (ex VAT)
9. **= profit per bottle (ex VAT)**

Profit views are ex VAT. Say "confirm the VAT treatment with your accountant" (VAT registration is unconfirmed). Fee figures are estimates until checked against Takealot Seller Portal for one product.

## Output
A small table per product (line, amount in R, 2 decimals), then margin % on the ex-VAT price. List any assumed or missing prices clearly. Never present estimates as confirmed.
