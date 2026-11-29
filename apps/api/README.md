# `@ungli-pakad` Python API + STT agent

FastAPI REST API and LiveKit Agents worker (Sarvam `STTRealtime`).

## Setup

From repo root (uses root `.env`):

```bash
cd apps/api
uv sync
```

Postgres:

```bash
docker compose up -d
```

## Run

```bash
# Terminal 1 — REST (tokens, tasks, sessions)
pnpm dev:api

# Terminal 2 — LiveKit agent (must stay running for STT)
pnpm dev:agent
```

- `GET /health`
- `POST /livekit/token` → `{ server_url, participant_token, room, agent_name }`
- `GET /tasks`, `POST /sessions`, `POST /intent` (stub)

Agent name: `ungli-stt-agent` (must match token dispatch).