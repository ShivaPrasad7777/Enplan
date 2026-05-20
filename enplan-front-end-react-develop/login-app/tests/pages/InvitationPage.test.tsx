import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock react-router hooks so we can control location.search and capture navigation
const mockNavigate = jest.fn();
let mockLocationSearch = '';
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ search: mockLocationSearch }),
}));

// Mock ENPLLogo from commonApp/common
jest.mock('commonApp/common', () => ({
  ENPLLogo: (props: any) => <div data-testid="enpl-logo" {...props} />,
}));

// getIconUrl will be used by the component twice (src and onError fallback).
// Tests will override this jest mock implementation where necessary.
const getIconUrl = jest.fn();
let mockResolveCommonBase = jest.fn();
jest.mock('commonApp/iconUtils', () => ({
  __esModule: true,
  default: (...args: any[]) => getIconUrl(...args),
  resolveCommonBase: () => mockResolveCommonBase(),
}));

import InvitationPage from '../../src/pages/InvitationPage';

describe('InvitationPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // default fallback used unless tests override
    getIconUrl.mockImplementation(() => 'fallback.svg');
    mockResolveCommonBase.mockImplementation(() => '');
    mockLocationSearch = '';
  });

  test('renders static invitation content and ENPL logo', () => {
    render(<InvitationPage />);

    expect(screen.getByTestId('invitation-white-container')).toBeInTheDocument();
    expect(screen.getByTestId('enpl-logo')).toBeInTheDocument();
    expect(screen.getByText(/You are invited to/i)).toBeInTheDocument();
    expect(screen.getByText(/ENPLAN - The Future Planning/i)).toBeInTheDocument();
    expect(screen.getByText(/We're excited to have you on board!/i)).toBeInTheDocument();
  });

  test('image onError replaces src when initial src is different from fallback', () => {
    // First call (src) return initial.svg, subsequent calls return fallback.svg
    getIconUrl.mockImplementationOnce(() => 'initial.svg').mockImplementation(() => 'fallback.svg');

    render(<InvitationPage />);

    const img = screen.getByAltText('u28') as HTMLImageElement;
    // initial src should be the initial value
    expect(img.getAttribute('src')).toContain('initial.svg');

    // Simulate image load error: handler should replace with fallback
    fireEvent.error(img);

    // After onError, src should have been updated to fallback.svg
    expect(img.getAttribute('src')).toContain('fallback.svg');
  });

  test('image onError does not change src when already fallback', () => {
    // Make getIconUrl return fallback for both calls (initial src equals fallback)
    getIconUrl.mockImplementation(() => 'fallback.svg');

    render(<InvitationPage />);

    const img = screen.getByAltText('u28') as HTMLImageElement;
    expect(img.getAttribute('src')).toContain('fallback.svg');

    // Simulate error - since src already equals fallback, handler should not alter it
    fireEvent.error(img);

    expect(img.getAttribute('src')).toContain('fallback.svg');
  });

  test('clicking action button navigates to set-password with email when present', () => {
    mockLocationSearch = '?email=test@example.com';

    render(<InvitationPage />);

    const btn = screen.getByRole('button', { name: /Set Your Password/i });
    fireEvent.click(btn);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/login/set-password', search: '?email=test%40example.com' });
  });

  test('clicking action button navigates to set-password without search when email absent', () => {
    mockLocationSearch = '';

    render(<InvitationPage />);

    const btn = screen.getByRole('button', { name: /Set Your Password/i });
    fireEvent.click(btn);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/login/set-password', search: '' });
  });

  test('uses commonBase when available and falls back to getIconUrl on error', () => {
    // make resolveCommonBase return a base so component uses that for src
    mockResolveCommonBase.mockImplementation(() => '/base');
    getIconUrl.mockImplementation(() => 'fallback.svg');

    render(<InvitationPage />);

    const img = screen.getByAltText('u28') as HTMLImageElement;
    // initial src should use the commonBase path
    expect(img.getAttribute('src')).toContain('/base/icons/u28.svg');

    // simulate error - it should switch to fallback from getIconUrl
    fireEvent.error(img);

    expect(img.getAttribute('src')).toContain('fallback.svg');
  });

  test('handles missing resolveCommonBase export', () => {
    jest.isolateModules(() => {
      jest.resetModules();

      // re-mock react-router-dom locally
      const localNavigate = jest.fn();
      jest.mock('react-router-dom', () => ({
        useNavigate: () => localNavigate,
        useLocation: () => ({ search: '' }),
      }));

      // minimal mocks for dependencies; iconUtils without resolveCommonBase
      jest.mock('commonApp/common', () => ({ ENPLLogo: (props: any) => <div data-testid="enpl-logo" {...props} /> }));
      jest.mock('commonApp/iconUtils', () => ({ __esModule: true, default: () => 'fallback.svg' }));
      jest.mock('commonApp/ActionButton', () => ({ __esModule: true, default: (props: any) => <button {...props}>{props.text}</button> }));

      const InvitationPageLocal = require('../../src/pages/InvitationPage').default;

      render(<InvitationPageLocal />);

      const img = screen.getByAltText('u28') as HTMLImageElement;
      expect(img.getAttribute('src')).toContain('fallback.svg');

      // clicking button should still navigate using localNavigate
      const btn = screen.getByRole('button', { name: /Set Your Password/i });
      fireEvent.click(btn);
      expect(localNavigate).toHaveBeenCalledWith({ pathname: '/login/set-password', search: '' });
    });
  });
});
