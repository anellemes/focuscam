import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CameraPreview } from './CameraPreview';

// Face detection depends on loading a real WASM model over the network,
// which has no place in a fast unit test — it's exercised manually/e2e.
// We mock the hook here and cover its own logic in useFaceDetection's and
// CameraManager's dedicated unit tests instead.
vi.mock('../hooks/useFaceDetection', () => ({
  useFaceDetection: vi.fn(() => ({ detection: null, modelStatus: 'loading' })),
}));

function mockGetUserMedia(impl: () => Promise<MediaStream>) {
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: vi.fn(impl) },
  });
}

function fakeStream(): MediaStream {
  return {
    getTracks: () => [{ stop: vi.fn(), addEventListener: vi.fn() }],
    getVideoTracks: () => [{ stop: vi.fn(), addEventListener: vi.fn() }],
  } as unknown as MediaStream;
}

describe('CameraPreview', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows "Camera active" once permission is granted', async () => {
    mockGetUserMedia(() => Promise.resolve(fakeStream()));
    render(<CameraPreview />);

    await waitFor(() => expect(screen.getByText('Camera active')).toBeInTheDocument());
  });

  it('shows a permission-denied message and retry option when access is refused', async () => {
    mockGetUserMedia(() =>
      Promise.reject(Object.assign(new Error('denied'), { name: 'NotAllowedError' })),
    );
    render(<CameraPreview />);

    await waitFor(() =>
      expect(screen.getByText('Camera access is required for FocusCam.')).toBeInTheDocument(),
    );
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('toggles the AI overlay on and off', async () => {
    mockGetUserMedia(() => Promise.resolve(fakeStream()));
    const user = userEvent.setup();
    render(<CameraPreview />);

    await waitFor(() => expect(screen.getByTestId('ai-overlay')).toBeInTheDocument());

    await user.click(screen.getByRole('checkbox', { name: 'Show AI Overlay' }));
    expect(screen.queryByTestId('ai-overlay')).not.toBeInTheDocument();
  });

  it('shows the model loading message inside the overlay', async () => {
    mockGetUserMedia(() => Promise.resolve(fakeStream()));
    render(<CameraPreview />);

    await waitFor(() =>
      expect(screen.getByText('Preparing your AI study assistant…')).toBeInTheDocument(),
    );
  });
});
