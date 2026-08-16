const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export interface HealthResponse {
  status: string;
}

export interface SessionResponse {
  id: string;
  started_at: string;
  ended_at: string | null;
  focused_seconds: number;
  distracted_seconds: number;
  away_seconds: number;
}

export interface SessionFinishPayload {
  focused_seconds: number;
  distracted_seconds: number;
  away_seconds: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  getHealth: () => request<HealthResponse>('/health'),

  startSession: () => request<SessionResponse>('/sessions', { method: 'POST' }),

  finishSession: (sessionId: string, payload: SessionFinishPayload) =>
    request<SessionResponse>(`/sessions/${sessionId}/finish`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  listSessions: () => request<SessionResponse[]>('/sessions'),

  getSession: (sessionId: string) => request<SessionResponse>(`/sessions/${sessionId}`),
};
