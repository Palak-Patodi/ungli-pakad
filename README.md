# Ungli Pakad

Voice-first Android guide for Hindi-speaking elders (see [ungli-pakad-prd.md](./ungli-pakad-prd.md)). On-screen chrome is English; spoken prompts stay Hindi.

## Monorepo

| Package | Path | Role |
|--------|------|------|
| `@ungli-pakad/mobile` | `apps/mobile` | Expo / React Native (Android v1) |
| Python API + agent | `apps/api` | FastAPI + LiveKit Sarvam STT/LLM/TTS agent |

## Prerequisites

- Node.js 20+ and pnpm 9+ (mobile)
- Python 3.11+ and [uv](https://github.com/astral-sh/uv) (API/agent)
- Docker (Postgres on host port **5433**)

## Setup

```bash
pnpm install
cp .env.example .env   # fill LIVEKIT_* and SARVAM_API_KEY
docker compose up -d   # Postgres → localhost:5433
cd apps/api && uv sync && cd ../..
```

## Run (STT smoke test)

Three terminals:

```bash
pnpm dev:api      # FastAPI :3000
pnpm dev:agent    # LiveKit worker (keep running)
pnpm dev:mobile   # Expo — press w for web, allow mic
```

Tap **Speak**, say Hindi/Hinglish (e.g. bhajan, doodh). The agent replies in Hindi; the screen shows short English status (Listening…, task name, Stop).

Android native LiveKit is not in Expo Go yet — use web for STT until a development build with `@livekit/react-native` is added.

## Android guide module (Phase 0–1)

Needs a **development build** (not Expo Go):

```bash
pnpm android:device   # expo run:android — plug in a phone
```

Then **Family** → enable Accessibility + Overlay → Phase 0 dump. See `apps/mobile/PHASE0.md`.

```bash
pnpm test             # StepEngine / IntentMatcher / SafetyGuard unit tests
```

## Docs

- API details: [apps/api/README.md](./apps/api/README.md)
- Assumptions: [DECISIONS.md](./DECISIONS.md)
- Phase 0 checklist: [apps/mobile/PHASE0.md](./apps/mobile/PHASE0.md)
