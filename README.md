# FocusCam

AI-powered Computer Vision Study Tracker.

FocusCam watches a webcam feed **entirely in the browser** and estimates whether you're
screen-facing, distracted, or away during a study session, then turns that into a
simple **Estimated Focus Score** and session analytics. No raw video ever leaves your
device.

> **Status:** Phases 1–4 of 22 complete — infrastructure, home page UI, camera access,
> and real-time face landmark detection. Head pose, the focus state machine, session
> tracking, dashboard, and gamification are not implemented yet. See
> [`TASKS.md`](./TASKS.md) for the full roadmap and current progress.

## Features (planned — see TASKS.md for what's actually done)

- Real-time Computer Vision (MediaPipe Face Landmarker + head pose)
- Local, on-device face landmark detection and head pose estimation
- Presence detection (Present / Away)
- Estimated Focus state (Focused / Distracted / Away / Checking)
- Study session analytics (focus score, streaks, history)
- Gamification (streaks, achievements, daily challenge)
- Privacy-first: raw video is never uploaded or stored

## Architecture

```mermaid
flowchart TD
    A[Camera] --> B[Computer Vision - MediaPipe]
    B --> C[Face Landmarks]
    C --> D[Head Pose Estimation]
    D --> E[Focus Analyzer / State Machine]
    E --> F[Session Tracker]
    F --> G[Backend API - FastAPI]
    G --> H[Database - SQLite]
    H --> I[Dashboard / Analytics]
```

Full details: [`ARCHITECTURE.md`](./ARCHITECTURE.md). Computer Vision design notes will
live in `docs/computer-vision.md` once Phase 4 begins.

## Tech Stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS, Recharts, MediaPipe Tasks Vision
**Backend:** Python, FastAPI, Pydantic, SQLAlchemy, SQLite
**Testing:** Vitest + React Testing Library (frontend), Pytest (backend)

## Project Structure

```text
focuscam/
  frontend/     React + TypeScript + Vite + Tailwind app
  backend/      FastAPI + SQLAlchemy + SQLite API
  docs/         Architecture & Computer Vision documentation (added in later phases)
  dev.sh        Convenience script to run both servers together
```

## Getting Started

### Prerequisites

- Node.js 20+
- Python 3.11+

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`, interactive docs at
`http://localhost:8000/docs`, and the health check at `http://localhost:8000/api/health`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app will be available at `http://localhost:5173`. On load it pings the backend
health endpoint and shows **Backend: online** once connected.

### Run both together

From the repo root (after both setups above have been run once):

```bash
./dev.sh
```

## Testing

```bash
# Frontend
cd frontend
npm run test
npm run typecheck
npm run lint

# Backend
cd backend
source venv/bin/activate
python -m pytest -v
```

## Privacy

FocusCam processes camera video **locally in the browser** using MediaPipe. Raw video
frames are never sent to the backend, uploaded, or stored. The backend only ever
receives session metadata and aggregated focus-state statistics (e.g. "FOCUSED from
10:00:00 to 10:18:31"), never images or biometric data.

## Roadmap

- **v2:** eye gaze estimation, improved attention estimation, personalized calibration
- **v3:** posture analysis, break recommendations, adaptive study sessions
- **v4:** AI study coach, personalized recommendations, learning analytics
- **v5:** AR study assistant, 3D environment understanding

## License

MIT (placeholder — update as needed before publishing).
