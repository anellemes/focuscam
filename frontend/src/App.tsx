import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { api } from './services/api';
import { HomePage } from './pages/HomePage';
import { SessionPage } from './pages/SessionPage';
import { DashboardPage } from './pages/DashboardPage';

type BackendStatus = 'checking' | 'online' | 'offline';

function App() {
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('checking');

  useEffect(() => {
    api
      .getHealth()
      .then((res) => setBackendStatus(res.status === 'ok' ? 'online' : 'offline'))
      .catch(() => setBackendStatus('offline'));
  }, []);

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/session" element={<SessionPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>

      {/* Dev-only connectivity indicator; not part of the product UI. */}
      <div
        className="fixed bottom-3 right-3 rounded-full border border-soft bg-cream px-3 py-1 text-xs text-text-secondary shadow-soft"
        data-testid="backend-status"
      >
        Backend:{' '}
        <span
          className={
            backendStatus === 'online'
              ? 'font-medium text-success'
              : backendStatus === 'offline'
                ? 'font-medium text-error'
                : 'text-text-secondary'
          }
        >
          {backendStatus}
        </span>
      </div>
    </>
  );
}

export default App;
