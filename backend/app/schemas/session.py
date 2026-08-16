from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    started_at: datetime
    ended_at: datetime | None
    focused_seconds: float
    distracted_seconds: float
    away_seconds: float


class SessionFinishRequest(BaseModel):
    focused_seconds: float
    distracted_seconds: float
    away_seconds: float
