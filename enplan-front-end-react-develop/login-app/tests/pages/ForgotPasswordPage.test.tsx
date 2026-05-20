import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mocks for navigation and services used by the page
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

// Mock SharedAuthLayout so children are directly visible
jest.mock('../../src/components/SharedAuthLayout', () => ({
  __esModule: true,
  default: ({ children }: any) => <div data-testid="shared">{children}</div>,
}));

// Mock TextField to expose input and pass through errorMessage as an attribute
jest.mock('commonApp/TextField', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ value, onChange, onBlur, placeholder, errorMessage, ...props }: any) => (
      React.createElement('div', { 'data-testid': 'text-field', errorMessage, ...props },
        React.createElement('label', null, 'Email'),
        React.createElement('input', {
          'data-testid': 'input-email',
          placeholder: placeholder || 'Email',
          value: value || '',
          onChange: (e: any) => onChange?.(e.target.value),
          onBlur: onBlur,
        })
      )
    )
  };
});

// Mock ActionButton to render a clickable button with provided text
jest.mock('commonApp/ActionButton', () => ({
  __esModule: true,
  default: ({ text, onClick, disabled }: any) => (
    <div>
      <button onClick={onClick}>{text}</button>
      <span data-testid="action-disabled" data-disabled={disabled ? 'true' : 'false'} />
    </div>
  ),
}));

// Mock services
const mockFetchUser = jest.fn();
jest.mock('../../src/services/userFetchService', () => ({
  fetchUserByEmail: (email: string) => mockFetchUser(email),
}));

const mockFetchSmtpConfig = jest.fn();
const mockSendSmtpTest = jest.fn();
jest.mock('../../src/services/smtpTestService', () => ({
  __esModule: true,
  default: {
    fetchSmtpConfigByEmail: (...args: any[]) => mockFetchSmtpConfig(...args),
    sendSmtpTest: (...args: any[]) => mockSendSmtpTest(...args),
  },
}));

// Import component under test after mocks
import ForgotPasswordPage from '../../src/pages/ForgotPasswordPage';

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockNavigate.mockClear();
  });

  test('does not call fetch onBlur when email is empty', async () => {
    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email');
    fireEvent.blur(input);
    await waitFor(() => expect(mockFetchUser).not.toHaveBeenCalled());
  });

  test('onBlur sets invalid error when user not found', async () => {
    mockFetchUser.mockResolvedValueOnce(null);
    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'noone@example.com' } });
    fireEvent.blur(input);

    await waitFor(() => expect(mockFetchUser).toHaveBeenCalledWith('noone@example.com'));
    await waitFor(() => expect(screen.getByTestId('action-disabled').getAttribute('data-disabled')).toEqual('true'));
  });

  test('onBlur clears error when fetch returns a user', async () => {
    mockFetchUser.mockResolvedValueOnce({ id: 1, email: 'a@b.com' });
    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'a@b.com' } });
    fireEvent.blur(input);

    await waitFor(() => expect(mockFetchUser).toHaveBeenCalledWith('a@b.com'));
    await waitFor(() => expect(screen.getByTestId('text-field').getAttribute('errormessage')).toEqual(''));
  });

  test('onBlur sets invalid when fetch throws', async () => {
    mockFetchUser.mockRejectedValueOnce(new Error('network'));
    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'err@example.com' } });
    fireEvent.blur(input);

    await waitFor(() => expect(mockFetchUser).toHaveBeenCalledWith('err@example.com'));
    await waitFor(() => expect(screen.getByTestId('action-disabled').getAttribute('data-disabled')).toEqual('true'));
  });

  test('click with empty email sets invalid error', async () => {
    render(<ForgotPasswordPage />);
    fireEvent.click(screen.getByText('Send Verification Code'));
    await waitFor(() => expect(screen.getByTestId('text-field').getAttribute('errormessage')).toEqual('Invalid email address'));
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('click when user not found sets invalid error', async () => {
    mockFetchUser.mockResolvedValueOnce(null);
    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'noone@example.com' } });
    fireEvent.click(screen.getByText('Send Verification Code'));

    await waitFor(() => expect(mockFetchUser).toHaveBeenCalledWith('noone@example.com'));
    await waitFor(() => expect(screen.getByTestId('action-disabled').getAttribute('data-disabled')).toEqual('true'));
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('click when smtp config missing sets SMTP configuration error', async () => {
    mockFetchUser.mockResolvedValueOnce({ id: 2, email: 'x@y.com' });
    mockFetchSmtpConfig.mockResolvedValueOnce(null);

    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'x@y.com' } });
    fireEvent.click(screen.getByText('Send Verification Code'));

    await waitFor(() => expect(mockFetchSmtpConfig).toHaveBeenCalledWith('x@y.com'));
    await waitFor(() => expect(screen.getByTestId('action-disabled').getAttribute('data-disabled')).toEqual('true'));
  });

  test('successful smtp send navigates to email-otp (Provider uppercase)', async () => {
    mockFetchUser.mockResolvedValueOnce({ id: 3, email: 'user@ex.com' });
    // use Provider uppercase to exercise provider lookup
    mockFetchSmtpConfig.mockResolvedValueOnce({ Provider: 'GMAIL' });
    mockSendSmtpTest.mockResolvedValueOnce({ success: true });

    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'user@ex.com' } });
    fireEvent.click(screen.getByText('Send Verification Code'));

    await waitFor(() => expect(mockSendSmtpTest).toHaveBeenCalledWith('GMAIL', 'user@ex.com'));
    expect(mockNavigate).toHaveBeenCalledWith('/login/email-otp', { state: { email: 'user@ex.com' } });
  });

  test('smtp send failure returns server message', async () => {
    mockFetchUser.mockResolvedValueOnce({ id: 4, email: 'who@ex.com' });
    mockFetchSmtpConfig.mockResolvedValueOnce({ provider: 'X' });
    mockSendSmtpTest.mockResolvedValueOnce({ success: false, message: 'Server error' });

    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'who@ex.com' } });
    fireEvent.click(screen.getByText('Send Verification Code'));

    await waitFor(() => expect(mockSendSmtpTest).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByTestId('action-disabled').getAttribute('data-disabled')).toEqual('true'));
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('smtp send throwing sets generic error', async () => {
    mockFetchUser.mockResolvedValueOnce({ id: 5, email: 'boom@ex.com' });
    mockFetchSmtpConfig.mockResolvedValueOnce({ provider: 'X' });
    mockSendSmtpTest.mockRejectedValueOnce(new Error('boom'));

    render(<ForgotPasswordPage />);
    const input = screen.getByTestId('input-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'boom@ex.com' } });
    fireEvent.click(screen.getByText('Send Verification Code'));

    await waitFor(() => expect(mockSendSmtpTest).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByTestId('action-disabled').getAttribute('data-disabled')).toEqual('true'));
  });
});
