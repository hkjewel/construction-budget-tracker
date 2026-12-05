# Construction Budget Tracker — Agentic Layer

## Draftable actions (low risk — auto)
- Auto-fill bill fields from a photo or SMS (later): drafts into the form, user reviews and saves.
- Auto-suggest vendor name based on past bills (later).
- Auto-tag bill with sector based on item description (later).

## Executable-after-approval actions (medium risk)
- Pre-fill a new bill from a parsed SMS (later): fills the form; user must tap Save.

## Human-only actions (critical)
- Delete a bill — always requires explicit human confirmation.
- Change a sector's approved budget — requires explicit human action.

## Named tools (later, when AI entry is added)
- `parse_bill_photo` — extracts structured fields from an image; returns draft, never saves.
- `suggest_vendor` — returns likely vendor name from past bills; suggestion only.
- `categorize_sector` — returns likely sector from item text; suggestion only.

No tool ever writes to the ledger directly. Every bill save is a human tap.

## Audit-log fields (when added)
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| action | text | `bill_created` / `bill_edited` / `bill_deleted` / `budget_changed` |
| entity_type | text | `bill` / `sector` / `vendor` |
| entity_id | uuid | |
| actor | text | user email or `system` |
| diff | jsonb | before/after values |
| created_at | timestamptz | default now() |

## v1 vs later
- **v1:** no agentic features; all actions are direct human form interactions.
- **Later:** AI-assisted entry with draft → review → save flow; audit log for all mutations.

## Risk levels
| Action | Risk | When |
|---|---|---|
| Parse photo to draft | Low (auto) | Later |
| Suggest vendor/sector | Low (auto) | Later |
| Save bill from draft | Medium (human taps save) | Later |
| Delete bill | Critical (human-only) | v1 |
| Change sector budget | Critical (human-only) | v1 |
