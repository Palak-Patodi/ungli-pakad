from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/intent", tags=["intent"])


class IntentBody(BaseModel):
    transcript: str = Field(min_length=1, max_length=500)
    device_id: str | None = None


@router.post("")
def match_intent(body: IntentBody) -> dict:
    return {
        "error": "not_implemented",
        "message": "Intent matching runs on the device until Phase 5 session sync is wired.",
        "received": {"transcriptLength": len(body.transcript)},
    }