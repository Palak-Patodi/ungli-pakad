from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ungli_api.db.models import Session as GuideSession
from ungli_api.db.session import get_db

router = APIRouter(prefix="/sessions", tags=["sessions"])


class CreateSessionBody(BaseModel):
    device_id: UUID
    task_id: UUID
    task_version: int = Field(gt=0)


class SessionOut(BaseModel):
    id: UUID
    started_at: object

    model_config = {"from_attributes": True}


@router.post("", status_code=201)
def create_session(body: CreateSessionBody, db: Session = Depends(get_db)) -> SessionOut:
    row = GuideSession(
        device_id=body.device_id,
        task_id=body.task_id,
        task_version=body.task_version,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return SessionOut.model_validate(row)