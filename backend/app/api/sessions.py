from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DbSession

from app.database.session import get_db
from app.models.session import StudySession
from app.schemas.session import SessionFinishRequest, SessionResponse

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.post("", response_model=SessionResponse, status_code=201)
def start_session(db: DbSession = Depends(get_db)) -> StudySession:
    session = StudySession()
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.patch("/{session_id}/finish", response_model=SessionResponse)
def finish_session(
    session_id: str, payload: SessionFinishRequest, db: DbSession = Depends(get_db)
) -> StudySession:
    session = db.get(StudySession, session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    session.ended_at = datetime.now(timezone.utc)
    session.focused_seconds = payload.focused_seconds
    session.distracted_seconds = payload.distracted_seconds
    session.away_seconds = payload.away_seconds
    db.commit()
    db.refresh(session)
    return session


@router.get("", response_model=list[SessionResponse])
def list_sessions(db: DbSession = Depends(get_db)) -> list[StudySession]:
    return db.query(StudySession).order_by(StudySession.started_at.desc()).all()


@router.get("/{session_id}", response_model=SessionResponse)
def get_session(session_id: str, db: DbSession = Depends(get_db)) -> StudySession:
    session = db.get(StudySession, session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return session
