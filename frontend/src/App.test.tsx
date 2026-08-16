import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ status: 'ok' }),
        }),
      ) as unknown as typeof fetch,
    );
  });

  it('renders the FocusCam wordmark on the home page', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText('FocusCam')).toBeInTheDocument();
  });

  it('shows the empty state when there are no sessions yet', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText('No study sessions yet 🌸')).toBeInTheDocument();
  });

  it('shows checking status before backend responds', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('backend-status').textContent).toContain('checking');
  });

  it('renders the study session page at /session', () => {
    render(
      <MemoryRouter initialEntries={['/session']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText('Study session 🌸')).toBeInTheDocument();
  });
});
