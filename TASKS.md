# FocusCam — Tasks

Legend: `[x]` done · `[ ]` not started

## Phase 1 — Project Infrastructure ✅

- [x] Scaffold frontend: React + TypeScript + Vite
- [x] Configure Tailwind CSS v4 with cozy-pink design tokens (colors only for now)
- [x] Scaffold backend: FastAPI + SQLAlchemy + SQLite + Pydantic
- [x] Environment variables (`.env.example` on both sides)
- [x] CORS configured for local frontend origin
- [x] `GET /api/health` endpoint returns `{"status": "ok"}`
- [x] Dev scripts (`npm run dev`, `uvicorn ...`, root `dev.sh`)
- [x] Linting: `oxlint` (frontend), `ruff` config (backend)
- [x] Type checking: `tsc --noEmit` (frontend)
- [x] Testing setup: Vitest + RTL (frontend), Pytest (backend)
- [x] Verified: frontend builds, backend runs, DB file is created, health check works
      end-to-end (frontend fetches `/api/health` and shows "Backend: online")
- [x] `README.md`, `ARCHITECTURE.md`, `TASKS.md` created

## Phase 2 — Cozy Pink UI ✅

- [x] Design system: color tokens, radii (20px cards, pill buttons), soft shadows,
      Plus Jakarta Sans (display) + Inter (body/data) type scale, ambient glow signature
      element, reduced-motion support
- [x] Home page (`/`) with today's stats summary + "Start Study Session" CTA
- [x] Empty state for first-time users ("No study sessions yet 🌸")
- [x] Basic client-side routing (`react-router-dom`) with an honest "coming soon"
      placeholder at `/session` until Phase 3 builds the real camera flow
- [x] Verified: build/typecheck/lint clean, 9/9 tests passing

## Phase 3 — Camera Access ✅

- [x] `CameraPreview.tsx` using `getUserMedia` (via `useCamera()` hook that owns the
      MediaStream lifecycle, mirrors the video for a natural "look in a mirror" feel,
      and always stops tracks on unmount)
- [x] Handle permission granted/denied, unavailable, loading, disconnected (track
      `ended` event), with a "Try again" retry action
- [x] "Show AI Overlay" toggle (overlay content itself is a placeholder until Phase 4
      wires in real Computer Vision — never faked data)
- [x] `/session` route now hosts the real camera preview + privacy notice
- [x] Verified: build/typecheck/lint clean, 12/12 tests passing (incl. permission-denied
      and overlay-toggle behavior with a mocked `getUserMedia`)

## Phase 4 — Computer Vision (Face Landmarks) ✅

- [x] `frontend/src/cv/` module: `CameraManager.ts` (throttled inference loop,
      decoupled from render FPS), `FaceLandmarker.ts` (MediaPipe wrapper), `types.ts`
      (extended with `FaceDetection`/`FaceLandmarkPoint`/`FaceModelStatus`)
- [x] Integrated MediaPipe Face Landmarker — runs client-side at ~15 FPS via
      `useFaceDetection()` hook, wired into `CameraPreview`'s AI overlay
- [x] WASM runtime served locally from `public/mediapipe/wasm` (copied from the npm
      package) instead of an external CDN; only the model *weights* file is fetched
      from Google's model CDN at runtime — no video ever leaves the browser either way
- [x] No face images or biometric embeddings are stored anywhere — detection results
      live only in React state for the current frame
- [x] Verified: build/typecheck/lint clean, 18/18 tests passing (incl. 5 new
      `CameraManager` throttling tests covering first-frame run, FPS throttling,
      readyState gating, non-overlapping async calls, and `stop()`)

## Phase 5 — Head Pose Estimation

- [ ] Compute yaw/pitch/roll from landmarks
- [ ] Configurable thresholds

## Phase 5b — Calibration

- [ ] Calibration screen + baseline yaw/pitch/roll capture

## Phase 5c — Person Presence

- [ ] Present/Absent detection with AWAY delay

## Phase 6 — Focus State Machine

- [ ] States: FOCUSED / DISTRACTED / AWAY / UNKNOWN
- [ ] Temporal smoothing / debounce

## Phase 7 — Study Session

- [ ] `useStudySession()` hook, session start/id/time tracking

## Phase 8 — Focus Score

- [ ] Real formula: focused / (focused + distracted + away) × 100
- [ ] Current & best streak tracking

## Phase 9 — Session Screen

- [ ] `/session` route with live camera + live stats

## Phase 10 — Session Summary

- [ ] `/session-summary` route with real aggregated results

## Phase 11 — Dashboard

- [ ] `/dashboard` route, today's stats, weekly charts (Recharts)

## Phase 12 — Gamification

- [ ] Daily goal, streaks, achievements

## Phase 13 — Daily Challenge

- [ ] Locally generated daily challenge (no LLM)

## Phase 14 — Mobile

- [ ] Responsive layout, front/back camera support

## Phase 15 — Privacy

- [ ] On-page privacy notice, confirm no raw video leaves the browser

## Phase 16 — Offline

- [ ] IndexedDB local session persistence + sync on reconnect

## Phase 17 — Backend API

- [ ] `POST /api/sessions`, `/api/sessions/{id}/events`, `/api/sessions/{id}/finish`
- [ ] `GET /api/sessions`, `/api/sessions/{id}`
- [ ] `GET /api/statistics/today`, `/api/statistics/weekly`
- [ ] `GET /api/achievements`, `/api/challenges/today`

## Phase 18 — Error Handling

- [ ] Camera unavailable / permission denied / face not visible / poor lighting /
      model loading / backend unavailable messages

## Phase 19 — Testing

- [ ] Focus score unit tests
- [ ] State machine unit tests
- [ ] Backend integration tests (sessions, events, statistics, achievements)

## Phase 20 — Performance

- [ ] Verify camera/CV/UI frame budgets, no leaks, cleanup on unmount

## Phase 21 — Accessibility

- [ ] Keyboard nav, ARIA labels, contrast, non-color-only status indicators

## Phase 22 — Documentation

- [ ] Final README polish
- [ ] `docs/computer-vision.md`
- [ ] `docs/architecture.md` (expanded)
