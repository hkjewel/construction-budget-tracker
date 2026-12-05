# Construction Budget Tracker — Test Plan

## v1 success scenario (manual)
1. Open app on mobile (no login) → dashboard loads with 5 sector cards and seed bills.
2. Verify Sanitary Piping Works shows budget 150,000 / spent 75,000 / remaining 75,000.
3. Tap "New Bill".
4. Enter date: today. Select sector: Sanitary Piping Works. Select vendor: Rahim Hardware. Item: "PVC pipe fittings — 2nd floor". Total: 12,000. Paid: 12,000. Due: 0. Tap Save.
5. Dashboard reloads → Sanitary Piping Works now shows spent 87,000 / remaining 63,000. ✓
6. New bill appears in recent bills list. ✓
7. Tap the bill → edit paid to 8,000, due to 4,000 → Save → sector spent updates to 83,000 / remaining 67,000. ✓
8. Delete the bill → confirm → sector returns to 75,000 / 75,000. ✓

## Empty state
- Delete all bills → dashboard shows "No bills yet. Log your first bill." each sector card shows full budget as remaining. ✓

## Error state
- Disconnect network, try to save a bill → form shows "Could not save. Check your connection and try again." No data lost. ✓

## Loading state
- Open dashboard → skeleton cards show while data loads → populated when ready. ✓

## Sector budget edit
- Open Sectors → edit Civil Construction Works budget from 800,000 to 900,000 → Save → dashboard remaining updates. ✓

## Vendor quick-add
- In New Bill form → tap "Add vendor" → enter "Karim Steel" → Save → vendor appears in dropdown. ✓

## Permission boundary (after Sprint 3)
- Log in as user A → see only A's bills. Log in as user B → see only B's bills. A cannot read B's data. ✓
