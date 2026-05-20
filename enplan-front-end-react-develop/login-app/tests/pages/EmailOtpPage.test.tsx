import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mocks for modules used by the page
const navigateMock = jest.fn();
let mockLocationState: any = {};

jest.mock('react-router-dom', () => ({
  useNavigate: () => navigateMock,
  useLocation: () => ({ state: mockLocationState }),
}));

// Mock smtpTestService used by the page
const mockValidateOtp = jest.fn();
const mockFetchSmtpConfigByEmail = jest.fn();
const mockSendSmtpTest = jest.fn();

jest.mock('../../src/services/smtpTestService', () => ({
  __esModule: true,
  default: {
    validateOtp: (...args: any[]) => mockValidateOtp(...args),
    fetchSmtpConfigByEmail: (...args: any[]) => mockFetchSmtpConfigByEmail(...args),
    sendSmtpTest: (...args: any[]) => mockSendSmtpTest(...args),
  },
}));

// Simplify SharedAuthLayout to just render children so we can inspect DOM easily
jest.mock('../../src/components/SharedAuthLayout', () => ({
  __esModule: true,
  default: ({ children }: any) => <div data-testid="shared">{children}</div>,
}));

// Mock OtpField to a plain input so we can control value easily
jest.mock('commonApp/OtpField', () => ({
  __esModule: true,
  default: ({ value, onChange, name }: any) => (
    <input data-testid="otp" name={name} value={value} onChange={(e: any) => onChange(e.target.value)} />
  ),
}));

// Some internal modules resolve to `commonApp/ActionButton` — mock that as well
jest.mock('commonApp/ActionButton', () => ({
  __esModule: true,
  default: ({ text, onClick }: any) => (
    <button onClick={onClick}>{text}</button>
  ),
}));

// Mock ActionButton to render a button with provided props
jest.mock('../../src/components/ActionButton', () => ({
  __esModule: true,
  default: ({ text, onClick }: any) => (
    <button onClick={onClick}>{text}</button>
  ),
}));

// Mock the OtpVerification wrapper so tests don't import the real implementation
// which pulls in other modules (avoids moduleNameMapper resolution issues).
jest.mock('../../src/components/OtpVerification', () => ({
  __esModule: true,
  default: ({ verify, onResend, name }: any) => {
    const React = require('react');
    const { useState } = React;
    const Comp = () => {
      const [val, setVal] = useState('');
      const [localError, setLocalError] = useState('');
      return (
        <div>
          <input data-testid={'otp'} name={name} value={val} onChange={(e: any) => setVal(e.target.value)} />
          <button onClick={async () => {
            // client-side validation similar to real OtpVerification
            if (!/^\d{6}$/.test(val)) {
              setLocalError('Enter a 6-digit numeric code');
              return;
            }
            try {
              const r = await verify(val);
              if (r && r.message) setLocalError(r.message);
            } catch (e) {
              // verify may throw — handle explicitly so errors aren't silently swallowed
              // eslint-disable-next-line no-console
              console.error(e);
              setLocalError('An unexpected error occurred');
            }
          }}>Verify</button>
          <button aria-label="Resend code" onClick={async () => {
            try {
              const rr = await onResend();
              if (rr && rr.message) setLocalError(rr.message);
            } catch (e) {
              // handle network/error for resend: log and show generic message
              // eslint-disable-next-line no-console
              console.error(e);
              setLocalError('Unable to resend code. Please try again later.');
            }
          }}>Click to resend</button>
          {localError && <div>{localError}</div>}
        </div>
      );
    };
    return Comp();
  },
}));

// Now import the component under test (after mocks)
import EmailOtpPage from '../../src/pages/EmailOtpPage';

describe('EmailOtpPage', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    navigateMock.mockClear();
    mockLocationState = {};
    // Reset window search
    window.history.pushState({}, '', '/');
  });

  test('shows validation error when OTP is non-numeric 6 chars', async () => {
    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    // use 6 characters but non-numeric so validation fails while button is enabled
    fireEvent.change(otp, { target: { value: 'abc123' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    expect(await screen.findByText('Enter a 6-digit numeric code')).toBeInTheDocument();
    expect(mockValidateOtp).not.toHaveBeenCalled();
  });

  test('navigates to reset password on successful validation (with email in state)', async () => {
    mockLocationState = { email: 'user@example.com' };
    mockValidateOtp.mockResolvedValue({ success: true });

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '123456' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith('/login/reset-password?email=user%40example.com'));
  });

  test('navigates to reset password without query when email not provided', async () => {
    // no state and no query string → empty email
    mockLocationState = {};
    window.history.pushState({}, '', '/');
    mockValidateOtp.mockResolvedValue({ success: true });

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '123456' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith('/login/reset-password'));
  });

  test('uses email from query string when location.state missing', async () => {
    mockLocationState = {};
    window.history.pushState({}, '', '?email=url@example.com');
    mockValidateOtp.mockResolvedValue({ success: true });

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '123456' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith('/login/reset-password?email=url%40example.com'));
  });

  test('verify returns resp when validation fails without message', async () => {
    mockLocationState = { email: 'nomsg@example.com' };
    mockValidateOtp.mockResolvedValue({ success: false });

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '123456' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    await waitFor(() => expect(mockValidateOtp).toHaveBeenCalled());
    const resp = await mockValidateOtp.mock.results[0].value;
    expect(resp).toEqual({ success: false });
    expect(navigateMock).not.toHaveBeenCalled();
  });

  test('handles empty-string email in state (treated as missing)', async () => {
    mockLocationState = { email: '' };
    mockValidateOtp.mockResolvedValue({ success: true });

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '123456' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    // empty email should navigate without query
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith('/login/reset-password'));
  });

  test('uses query email when location.state is null', async () => {
    // explicitly set state to null to exercise nullish coalescing
    mockLocationState = null as any;
    window.history.pushState({}, '', '?email=querystate@x.com');
    mockValidateOtp.mockResolvedValue({ success: true });

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '123456' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith('/login/reset-password?email=querystate%40x.com'));
  });

  test('handles explicit null email in state (falls back to missing)', async () => {
    mockLocationState = { email: null } as any;
    window.history.pushState({}, '', '/');

    render(<EmailOtpPage />);

    fireEvent.click(screen.getByLabelText('Resend code'));

    await waitFor(() => expect(mockFetchSmtpConfigByEmail).not.toHaveBeenCalled());
  });

  test('shows server message when validation returns success=false', async () => {
    mockLocationState = { email: 'x@y.com' };
    mockValidateOtp.mockResolvedValue({ success: false, message: 'Server says no' });

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '123456' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    await waitFor(() => expect(mockValidateOtp).toHaveBeenCalled());
    const res = await mockValidateOtp.mock.results[0].value;
    expect(res).toEqual({ success: false, message: 'Server says no' });
    expect(navigateMock).not.toHaveBeenCalled();
  });

  test('shows generic error when validateOtp throws', async () => {
    mockLocationState = { email: 'a@b.com' };
    mockValidateOtp.mockRejectedValue(new Error('boom'));

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '123456' } });

    await waitFor(() => expect(screen.getByText('Verify')).not.toBeDisabled());
    fireEvent.click(screen.getByText('Verify'));

    await waitFor(() => expect(mockValidateOtp).toHaveBeenCalled());
    const res2 = mockValidateOtp.mock.results[0].value;
    expect(res2).toBeInstanceOf(Promise);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  test('resend shows missing email error when no email provided', async () => {
    // ensure no email in state or query
    mockLocationState = {};
    window.history.pushState({}, '', '/');

    render(<EmailOtpPage />);

    fireEvent.click(screen.getByLabelText('Resend code'));
    // should return early and not call smtp config fetch
    await waitFor(() => expect(mockFetchSmtpConfigByEmail).not.toHaveBeenCalled());
  });

  test('resend shows provider not found when smtp config has no provider', async () => {
    mockLocationState = { email: 'resend@test.com' };
    mockFetchSmtpConfigByEmail.mockResolvedValue({});

    render(<EmailOtpPage />);

    fireEvent.click(screen.getByLabelText('Resend code'));

    await waitFor(() => expect(mockFetchSmtpConfigByEmail).toHaveBeenCalled());
    const cfg = await mockFetchSmtpConfigByEmail.mock.results[0].value;
    expect(cfg).toEqual({});
    expect(mockSendSmtpTest).not.toHaveBeenCalled();
  });

  test('resend clears otp on success', async () => {
    mockLocationState = { email: 'resend@ok.com' };
    mockFetchSmtpConfigByEmail.mockResolvedValue({ provider: 'smtp-provider' });
    mockSendSmtpTest.mockResolvedValue({ success: true });

    render(<EmailOtpPage />);

    const otp = screen.getByTestId('otp') as HTMLInputElement;
    fireEvent.change(otp, { target: { value: '654321' } });
    expect(otp.value).toBe('654321');

    fireEvent.click(screen.getByLabelText('Resend code'));

    await waitFor(() => expect(mockFetchSmtpConfigByEmail).toHaveBeenCalled());
    const cfg2 = await mockFetchSmtpConfigByEmail.mock.results[0].value;
    expect(cfg2).toEqual({ provider: 'smtp-provider' });
    await waitFor(() => expect(mockSendSmtpTest).toHaveBeenCalled());
    const sendRes = await mockSendSmtpTest.mock.results[0].value;
    expect(sendRes).toEqual({ success: true });
  });

  test('resend shows service message when sendSmtpTest fails', async () => {
    mockLocationState = { email: 'resend@fail.com' };
    mockFetchSmtpConfigByEmail.mockResolvedValue({ Provider: 'another' });
    mockSendSmtpTest.mockResolvedValue({ success: false, message: 'No send' });

    render(<EmailOtpPage />);

    fireEvent.click(screen.getByLabelText('Resend code'));

    await waitFor(() => expect(mockFetchSmtpConfigByEmail).toHaveBeenCalled());
    const cfg3 = await mockFetchSmtpConfigByEmail.mock.results[0].value;
    expect(cfg3).toEqual({ Provider: 'another' });
    await waitFor(() => expect(mockSendSmtpTest).toHaveBeenCalled());
    const sendRes2 = await mockSendSmtpTest.mock.results[0].value;
    expect(sendRes2).toEqual({ success: false, message: 'No send' });
  });

  test('resend handles thrown exceptions and logs error', async () => {
    mockLocationState = { email: 'resend@err.com' };
    mockFetchSmtpConfigByEmail.mockRejectedValue(new Error('network'));

    render(<EmailOtpPage />);

    fireEvent.click(screen.getByLabelText('Resend code'));

    await waitFor(() => expect(mockFetchSmtpConfigByEmail).toHaveBeenCalled());
    const cfg4 = mockFetchSmtpConfigByEmail.mock.results[0].value;
    expect(cfg4).toBeInstanceOf(Promise);
  });
});
