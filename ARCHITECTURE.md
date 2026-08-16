# FocusCam — Architecture

## Overview

FocusCam is split into two independently runnable applications:

- **`frontend/`** — a React + TypeScript SPA that owns the camera, all Computer Vision
  inference, the Focus state machine, and the UI. This is where nearly all of the
  "interesting" real-time work happens.
- **`backend/`** — a FastAPI service that persists session metadata and serves
  aggregated statistics. It never sees video and does no CV itself.

```text
Frontend (browser)                         Backend (server)
┌─────────────────────────────┐            ┌──────────────────────────┐
│ Camera (getUserMedia)        │            │ FastAPI                  │
│   ↓                          │            │  ├── API routes          │
│ Computer Vision (MediaPipe)  │            │  ├── Pydantic schemas    │
│   ↓                          │  events /  │  ├── SQLAlchemy models   │
│ Face Landmarks                │  metadata │  └── SQLite database     │
│   ↓                          │  ────────► │                          │
│ Head Pose Estimation          │  (HTTP)    │                          │
│   ↓                          │            │                          │
│ Focus Analyzer (state machine)│            │                          │
│   ↓                          │            │                          │
│ Session Engine                │            │                          │
│   ↓                          │            │                          │
│ Dashboard / Analytics UI      │◄────────── │  statistics endpoints    │
└─────────────────────────────┘            └──────────────────────────┘
```

## Why Computer Vision runs entirely client-side

1. **Privacy.** Sending continuous webcam video to a server for study-tracking is a
   disproportionate privacy cost for what the feature needs. Running inference
   on-device means raw video never has to leave the user's machine at all.
2. **Latency.** Local inference avoids network round-trips, which matters for a
   real-time overlay (target: 10–20 CV inferences/sec).
3. **Cost & scale.** No GPU/CPU inference cost on the server, and the app scales
   naturally with the number of users' own devices instead of server capacity.
4. **Simplicity of the trust boundary.** If video never leaves the browser, there's
   an entire category of data-handling, storage, and compliance concerns that simply
   don't apply.

This is why the `frontend/src/cv/` layer (added in Phase 4+) is a first-class, isolated
module — not something glued into React components — so that this pipeline is easy to
inspect, test, and reason about independently of the UI.

## Why the backend only receives events, not video

The backend's job is narrow on purpose: store *what happened* (state transitions,
durations, aggregate scores), not *how it was determined*. Concretely, the frontend
will only ever POST things like:

```json
{ "state": "FOCUSED", "started_at": "...", "ended_at": "..." }
```

never image frames or landmark coordinates. This keeps the backend's data model small,
keeps biometric-adjacent data out of persistent storage entirely, and means the API
surface is stable even as the CV pipeline evolves (Phase 4 heuristics can be swapped
out later without changing what's stored).

## Why SQLite for the MVP

SQLite requires no separate server process, ships with Python, and is more than
sufficient for a single-user local MVP and for portfolio/demo purposes. The data layer
is written against SQLAlchemy's engine/session abstractions (`app/database/session.py`)
rather than raw SQLite calls, so the only change needed to move to PostgreSQL later is:

1. `pip install psycopg2-binary` (or `asyncpg` for an async engine)
2. Change `DATABASE_URL` in `.env` to a `postgresql://...` URL
3. Remove the SQLite-only `check_same_thread` connect arg (already conditional on the
   URL scheme in `session.py`)

No model or query code needs to change, since SQLAlchemy abstracts the dialect
differences for the data types this project uses.

## Backend layout

```text
backend/app/
  api/          Route handlers (thin — validate input, call services, return schema)
  models/       SQLAlchemy ORM models (the database schema)
  schemas/      Pydantic request/response models (the API contract)
  services/     Business logic (focus score calculation, streak tracking, etc.)
  database/     Engine/session setup
  config/       Settings (env-driven)
  tests/        Pytest suite
```

Routes stay thin on purpose: validation and serialization happen via Pydantic schemas,
persistence happens via SQLAlchemy models, and anything resembling a calculation
(focus score, streaks, achievement unlocking) belongs in `services/` so it can be unit
tested without spinning up the HTTP layer.

## Frontend layout

```text
frontend/src/
  components/   Reusable presentational UI pieces
  pages/        Route-level views (/, /session, /session-summary, /dashboard)
  hooks/        Stateful logic (useStudySession, camera lifecycle, etc.)
  cv/           Computer Vision pipeline (camera, landmarks, pose, focus analyzer)
  services/     HTTP client(s) for talking to the backend
  types/        Shared TypeScript types
  utils/        Pure helper functions
```

Keeping `cv/` separate from `components/` means the Computer Vision logic has no
dependency on React and can be unit tested and reasoned about on its own — it's the
core "portfolio" part of this project.

## Current status (Phase 1)

Only project infrastructure exists so far: a working Vite/React/Tailwind frontend, a
working FastAPI/SQLAlchemy/SQLite backend, a `/api/health` endpoint, CORS configured
for local dev, and test/lint/typecheck tooling wired up on both sides. Everything from
Phase 2 onward (UI, camera, CV, session tracking, persistence, dashboard, etc.) is not
yet implemented — see `TASKS.md`.
