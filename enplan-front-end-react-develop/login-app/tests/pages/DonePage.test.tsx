import React from 'react';
import { render, screen, act, cleanup } from '@testing-library/react';
import DonePage from '../../src/pages/DonePage';

// Mock react-router's useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...(jest.requireActual('react-router-dom') as any),
  useNavigate: () => mockNavigate,
}));

// Mock ENPLLogo from commonApp to avoid rendering external svg
jest.mock('commonApp/common', () => ({
  ENPLLogo: ({ height, ariaLabel }: any) => (
    <img alt={ariaLabel || 'ENPL logo'} height={height} src="/logo.png" />
  ),
}));

describe('DonePage', () => {
  afterEach(() => {
    jest.useRealTimers();
    mockNavigate.mockReset();
    cleanup();
  });

  test('renders expected text and svg with aria-label', () => {
    render(<DonePage />);

    // Heading
    expect(screen.getByRole('heading', { name: /All Done!/i })).toBeInTheDocument();

    // Redirecting text
    expect(screen.getByText(/Redirecting to login page in few seconds/i)).toBeInTheDocument();

    // Inline svg has aria-label done
    expect(screen.getByLabelText('done')).toBeInTheDocument();

    // ENPL logo mock renders an image with alt
    expect(screen.getByAltText('ENPL logo')).toBeInTheDocument();
  });

  test('navigates to /login after 3 seconds', () => {
    jest.useFakeTimers();

    render(<DonePage />);

    // Initially should not have been called
    expect(mockNavigate).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(2999);
    });
    expect(mockNavigate).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(1);
    });

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  test('clears timeout on unmount to avoid navigation', () => {
    jest.useFakeTimers();

    const { unmount } = render(<DonePage />);

    act(() => {
      jest.advanceTimersByTime(1500);
    });

    // Unmount before the timeout completes
    unmount();

    act(() => {
      jest.runOnlyPendingTimers();
    });

    // navigate should not have been called after unmount
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
