import uuid
from datetime import timedelta

from fastapi import APIRouter, HTTPException
from livekit.api import AccessToken, RoomAgentDispatch, RoomConfiguration, VideoGrants
from pydantic import BaseModel, Field

from ungli_api.config import get_settings

router = APIRouter(prefix="/livekit", tags=["livekit"])


class TokenRequest(BaseModel):
    identity: str | None = Field(default=None, max_length=128)


class TokenResponse(BaseModel):
    server_url: str
    participant_token: str
    room: str
    agent_name: str


@router.post("/token", response_model=TokenResponse, status_code=201)
def create_token(body: TokenRequest | None = None) -> TokenResponse:
    settings = get_settings()
    if not all([
        settings.livekit_url,
        settings.livekit_api_key,
        settings.livekit_api_secret,
    ]):
        raise HTTPException(
            status_code=503,
            detail="Key not set: LiveKit credentials are not configured.",
        )    
    room = f"ungli-{uuid.uuid4()}"
    identity = (body.identity if body and body.identity else None) or f"elder-{uuid.uuid4().hex[:8]}"

    token = (
        AccessToken(settings.livekit_api_key, settings.livekit_api_secret)
        .with_identity(identity)
        .with_ttl(timedelta(minutes=10))
        .with_grants(
            VideoGrants(
                room_join=True,
                room=room,
                can_publish=True,
                can_subscribe=True,
                can_publish_data=True,
            )
        )
        .with_room_config(
            RoomConfiguration(
                agents=[RoomAgentDispatch(agent_name=settings.livekit_agent_name)],
            )
        )
        .to_jwt()
    )

    return TokenResponse(
        server_url=settings.livekit_url,
        participant_token=token,
        room=room,
        agent_name=settings.livekit_agent_name,
    )