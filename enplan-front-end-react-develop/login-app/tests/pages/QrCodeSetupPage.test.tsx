import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import QrCodeSetupPage from '../../src/pages/QrCodeSetupPage';

// Mock react-router-dom hooks
const mockNavigate = jest.fn();
const mockUseLocation = jest.fn();

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => mockUseLocation(),
}));

// Mock SharedAuthLayout to render children plainly (keeps tests focused)
jest.mock('../../src/components/SharedAuthLayout', () => ({
  __esModule: true,
  default: ({ children, icon }: any) => (
    <div data-testid="shared-layout">
      <div data-testid="icon-area">{icon}</div>
      <div data-testid="children">{children}</div>
    </div>
  ),
}));

// Mock ActionButton to render a real button so clicks can be asserted
jest.mock('commonApp/ActionButton', () => ({
  __esModule: true,
  default: ({ text, onClick }: any) => (
    <button data-testid="action-button" onClick={onClick}>{text}</button>
  ),
}));

describe('QrCodeSetupPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('strips session_state from search and calls navigate (no other params)', () => {
    mockUseLocation.mockReturnValue({ state: { qrUrl: 'x' }, search: '?session_state=abc', pathname: '/some/path' });

    render(<QrCodeSetupPage />);

    expect(mockNavigate).toHaveBeenCalledWith('/some/path', { replace: true, state: { qrUrl: 'x' } });
  });

  test('strips session_state and preserves other query params when navigating', () => {
    mockUseLocation.mockReturnValue({ state: { qrUrl: 'x' }, search: '?session_state=abc&foo=bar', pathname: '/some/path' });

    render(<QrCodeSetupPage />);

    expect(mockNavigate).toHaveBeenCalledWith('/some/path?foo=bar', { replace: true, state: { qrUrl: 'x' } });
  });

  test('handles missing location.state gracefully (no state key)', () => {
    // location object without state property
    mockUseLocation.mockReturnValue({ search: '', pathname: '/login' } as any);

    render(<QrCodeSetupPage />);

    const returnBtn = screen.getByRole('button', { name: /return/i });
    expect(returnBtn).toBeInTheDocument();
  });

  test('renders QR image when qrUrl is provided', () => {
    const fakeQr = 'http://example.com/qr.png';
    mockUseLocation.mockReturnValue({ state: { qrUrl: fakeQr, email: 'a@b.com' } });

    render(<QrCodeSetupPage />);

    // icon area is present
    expect(screen.getByTestId('shared-layout')).toBeInTheDocument();
    // image should be in the document with correct src and alt
    const img = screen.getByRole('img', { name: /authenticator qr code/i });
    expect(img).toHaveAttribute('src', fakeQr);
  });

  test('shows return button and navigates to /login when qrUrl is missing', () => {
    mockUseLocation.mockReturnValue({ state: {} });

    render(<QrCodeSetupPage />);

    // Should show message and a button labeled Return
    const returnBtn = screen.getByRole('button', { name: /return/i });
    expect(returnBtn).toBeInTheDocument();

    // simulate click - it should call navigate with /login
    fireEvent.click(returnBtn);

    try {
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    } catch (err) {
      // If assertion fails, still ensure we provide useful error
      throw new Error('Expected navigate to be called with /login but it was not. ' + err);
    }
  });

  test('clicking Next navigates to 2fa-verify with email state (including empty email)', () => {
    // Case 1: with email
    mockUseLocation.mockReturnValueOnce({ state: { qrUrl: 'x', email: 'me@here.com' } });
    render(<QrCodeSetupPage />);

    const nextBtn = screen.getByTestId('action-button');
    fireEvent.click(nextBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/login/2fa-verify', { state: { email: 'me@here.com' } });

    // Case 2: without email (should pass empty string)
    mockUseLocation.mockReturnValueOnce({ state: { qrUrl: 'x' } });
    render(<QrCodeSetupPage />);
    const nextBtn2 = screen.getAllByTestId('action-button').slice(-1)[0];
    fireEvent.click(nextBtn2);

    expect(mockNavigate).toHaveBeenCalledWith('/login/2fa-verify', { state: { email: '' } });
  });

  test('renders fingerprint icon element and accessible attributes', () => {
    mockUseLocation.mockReturnValue({ state: { qrUrl: 'y' } });
    render(<QrCodeSetupPage />);

    // icon area should exist inside mocked SharedAuthLayout
    const iconArea = screen.getByTestId('icon-area');
    expect(iconArea).toBeInTheDocument();

    // fingerprint icon should render (as svg element from mock library)
    // We check that the icon area contains an element (node)
    expect(iconArea.firstChild).toBeTruthy();
  });
});
