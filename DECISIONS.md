# Decisions and assumptions

## Monorepo (updated 2025-11-29)

- **Layout:** `apps/mobile` (Expo / pnpm), `apps/api` (**Python** FastAPI + LiveKit agent). Node Express and Drizzle `packages/db` removed.
- **Backend stack:** Python, FastAPI, SQLAlchemy, PostgreSQL, LiveKit Agents + Sarvam STT.
- **Family dashboard:** Not in repo yet.

## Speech (STT + realtime audio)

- **Realtime transport:** LiveKit Cloud. Mobile gets a short-lived token from `POST /livekit/token`; never holds LiveKit API secret or Sarvam key.
- **Voice stack (LiveKit agent):** Sarvam end-to-end — `STTRealtime` (`saaras:v4`), `LLM` (`sarvam-105b-conversations`), `TTS` (`bulbul:v3` / `shubh`, `hi-IN`). Same `SARVAM_API_KEY`.
- **Agent defaults:** `vad=None`, `turn_detection="stt"` — Sarvam server VAD only. Agent greets and replies in short Hindi; product Dikhao overlay TTS can still move on-device later.
- **Mobile STT client:** `livekit-client` + `lk.transcription` text streams. **Web first** for testing; Android needs `@livekit/react-native` + a development build (not Expo Go).
- **Privacy:** Audio leaves the phone (LiveKit → Sarvam). Disclose in family setup and privacy policy.

## Ordering / Swiggy MCP (2025-11-29)

- **Rejected for now:** Swiggy Instamart MCP will not be integrated. It needs OAuth (phone OTP / linked Swiggy account) and is a connector path, not Dikhao UI teaching. Stay on app-guidance (e.g. Blinkit to cart) per v1 PRD; MCP stays “later / out of scope” until explicitly revisited.

## Phase 0–4 scaffold (2025-11-29)

- Local Expo module `apps/mobile/modules/ungli-guide`: AccessibilityService dump, overlay circle + Stop, volume-kill event hook.
- JS engines: `StepEngine`, `IntentMatcher`, `SafetyGuard`, selector matching + unit tests.
- Task JSON for YouTube / WhatsApp / Blinkit — **selectors are provisional placeholders**. Replace only after real dumps (`PHASE0.md`). Never invent on device.
- Phase 0 acceptance (device dumps + go/no-go table) still **pending** until `expo run:android` on hardware.
- Phase 5 family web dashboard still deferred.

## Mobile UI (2025-11-29)

- Brand assets from `ungli-pakad-logo/`; mark via `react-native-svg` (`LogoMark`).
- Elder home: large mic wired to LiveKit STT (web), **रुको** stops the session.
- **परिवार** tab: family setup checklist placeholder.

## API

- Python FastAPI: `/health`, `/livekit/token`, `/tasks`, `/sessions`, `/intent` (stub).
- Schema via SQLAlchemy `create_all` (PRD §8). Alembic migrations can come later.