from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (imported for side effect: registers ORM models on Base)
from app.api import health, sessions
from app.config.settings import get_settings
from app.database.session import Base, engine

settings = get_settings()

# Phase 1: create tables directly on startup. Future phases will introduce
# proper migrations (e.g. Alembic) once the schema stabilizes.
Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(sessions.router, prefix="/api")


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "FocusCam API is running. See /docs for API documentation."}
