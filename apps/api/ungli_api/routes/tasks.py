from uuid import UUID

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from ungli_api.db.models import TaskDefinition
from ungli_api.db.session import get_db

router = APIRouter(prefix="/tasks", tags=["tasks"])


class TaskOut(BaseModel):
    id: UUID
    version: int
    app_package: str
    title_hi: str
    steps_json: dict
    min_app_version: str | None

    model_config = {"from_attributes": True}


@router.get("")
def list_tasks(
    version: int | None = Query(default=None),
    db: Session = Depends(get_db),
) -> dict:
    stmt = select(TaskDefinition).where(TaskDefinition.active.is_(True))
    if version is not None:
        stmt = stmt.where(TaskDefinition.version == version)
    rows = db.scalars(stmt).all()
    return {"tasks": [TaskOut.model_validate(r) for r in rows]}