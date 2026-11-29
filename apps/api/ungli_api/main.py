from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from ungli_api.config import get_settings
from ungli_api.db.session import init_db
from ungli_api.routes import intent, livekit, sessions, tasks


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        init_db()
    except Exception as exc:  # noqa: BLE001 — STT/token should still work without Postgres
        print(f"warning: database init skipped ({exc})")
    yield


app = FastAPI(title="Ungli Pakad API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(livekit.router)
app.include_router(tasks.router)
app.include_router(sessions.router)
app.include_router(intent.router)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "ungli-pakad-api", "runtime": "python"}


def run() -> None:
    import uvicorn

    settings = get_settings()
    uvicorn.run(
        "ungli_api.main:app",
        host="0.0.0.0",
        port=settings.port,
        reload=settings.node_env == "development",
    )


if __name__ == "__main__":
    run()