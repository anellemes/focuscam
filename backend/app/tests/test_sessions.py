from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_start_session_creates_record() -> None:
    response = client.post("/api/sessions")
    assert response.status_code == 201
    body = response.json()
    assert "id" in body
    assert body["ended_at"] is None
    assert body["focused_seconds"] == 0.0


def test_finish_session_updates_record() -> None:
    start = client.post("/api/sessions")
    session_id = start.json()["id"]

    finish = client.patch(
        f"/api/sessions/{session_id}/finish",
        json={"focused_seconds": 120.5, "distracted_seconds": 30.0, "away_seconds": 5.0},
    )
    assert finish.status_code == 200
    body = finish.json()
    assert body["focused_seconds"] == 120.5
    assert body["distracted_seconds"] == 30.0
    assert body["away_seconds"] == 5.0
    assert body["ended_at"] is not None


def test_finish_nonexistent_session_returns_404() -> None:
    response = client.patch(
        "/api/sessions/does-not-exist/finish",
        json={"focused_seconds": 1, "distracted_seconds": 1, "away_seconds": 1},
    )
    assert response.status_code == 404


def test_list_sessions_returns_started_session() -> None:
    client.post("/api/sessions")
    response = client.get("/api/sessions")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1


def test_get_session_by_id() -> None:
    start = client.post("/api/sessions")
    session_id = start.json()["id"]

    response = client.get(f"/api/sessions/{session_id}")
    assert response.status_code == 200
    assert response.json()["id"] == session_id


def test_get_nonexistent_session_returns_404() -> None:
    response = client.get("/api/sessions/does-not-exist")
    assert response.status_code == 404
