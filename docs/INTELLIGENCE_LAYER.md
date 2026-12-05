# Construction Budget Tracker — Intelligence Layer

## Messy inputs (later)
- Photo of a bill/memo (handwritten or printed).
- SMS payment confirmation from mobile banking.
- Voice memo describing a payment.

## Auto-structure schema (later — AI-assisted entry)
```json
{
  "bill_date": "2025-01-15",
  "sector_name": "Sanitary Piping Works",
  "vendor_name": "Rahim Hardware",
  "item_description": "PVC pipes and fittings",
  "total_amount": 12000,
  "paid_amount": 12000,
  "due_amount": 0,
  "confidence": 0.82,
  "source": "photo",
  "review_status": "unreviewed"
}
```
User reviews and confirms → bill is saved with `review_status = 'confirmed'`.

## Events to track
- Bill created / edited / deleted.
- Sector budget changed.
- Vendor added.
- Sector spending crossed 80% of budget (warning).
- Sector spending exceeded budget (overrun alert).

## Scoring rules (v1 — rule-based, no AI needed)
- **Sector utilization** = `sum(paid_amount) / budget_amount`. Display as % on dashboard.
- **Warning threshold:** utilization ≥ 80% → yellow.
- **Overrun threshold:** utilization > 100% → red.
- **Project total spent** = `sum(all bills.paid_amount)`.
- **Project total budget** = `sum(all sectors.budget_amount)`.

## What gets ranked (later)
- Bills by amount (largest first) for review.
- Sectors by remaining budget (lowest first) for attention.
- Vendors by total billed (highest first).

## v1 vs later
- **v1:** rule-based utilization %, warning/overrun thresholds, dashboard math. No AI.
- **Later:** AI bill-entry from photo/SMS, vendor auto-suggest, smart categorization, spending forecasts.
