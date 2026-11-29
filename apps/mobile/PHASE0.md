# Phase 0 report (scaffold)

## STT

- **Engine:** Sarvam Saaras v4 via LiveKit (product decision; no 30-clip corpus).
- **Status:** Provisional until elder voice testing after Phase 3.

## Accessibility dump

Native module: `modules/ungli-guide` (`dumpAccessibilityTree`).

### How to capture (device required)

1. Connect a low-end Android phone (API 26+, USB debugging).
2. `cd apps/mobile && npx expo run:android`
3. Enable **Ungli Pakad** in Accessibility settings + overlay permission (परिवार tab).
4. Open YouTube / WhatsApp / Blinkit, then use the Phase 0 dump actions on परिवार.
5. Save JSON dumps under `spikes/a11y/` and fill the table below.

| App | Package | Dump file | Key targets findable? | Dump→JS ms | Go/No-go |
|-----|---------|-----------|----------------------|------------|----------|
| YouTube | com.google.android.youtube | | TBD — do not invent selectors | | |
| WhatsApp | com.whatsapp | | TBD | | |
| Blinkit | com.grofers.customerapp | | TBD | | |

**Rule:** Never invent UI selectors. If a required button has no resource id / text / content-description, mark **no-go** for that task until vision fallback.

## Acceptance

- [ ] STT recommendation recorded (Sarvam — done provisionally)
- [ ] Three dumps captured on device
- [ ] Go/no-go filled per task
