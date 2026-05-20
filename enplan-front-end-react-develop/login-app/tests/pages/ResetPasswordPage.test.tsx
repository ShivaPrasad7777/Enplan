import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mocks and spies
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ search: '' }),
}));

const mockSetPassword = jest.fn();
const mockSetSubmitting = jest.fn();

jest.mock('../../src/hooks/usePasswordForm', () => ({
  __esModule: true,
  default: jest.fn(),
}));
const usePasswordForm = require('../../src/hooks/usePasswordForm').default as jest.Mock;

// Mock PasswordForm to use the mocked hook values and call onSubmitService directly
jest.mock('../../src/components/PasswordForm', () => ({
  __esModule: true,
  default: (props: any) => {
    const React = require('react');
    const hook = require('../../src/hooks/usePasswordForm').default as jest.Mock;
    const state = hook();
    const isValid = typeof props.validate === 'function' ? props.validate(state.password, state.emailFromUrl) : true;
    const disabled = !!state.submitting || !!state.confirmError || !isValid;
    return React.createElement(
      'button',
      {
        onClick: async () => {
          if (!props.onSubmitService) return;
          try {
            state.setSubmitting(true);
            const res = await props.onSubmitService(state.emailFromUrl, state.password);
            if (res && res.success) {
              const nav = require('react-router-dom').useNavigate();
              if (props.successNavigate) nav(props.successNavigate);
            } else {
              console.error('Failed to save password', res?.error ?? res?.data);
            }
          } catch (e) {
            console.error(e);
          } finally {
            state.setSubmitting(false);
          }
        },
        disabled,
      },
      props.buttonText || 'submit'
    );
  },
}));

const mockUpdate = jest.fn();
jest.mock('../../src/services/passwordSetupService', () => ({
  __esModule: true,
  updatePasswordForEmail: (...args: any[]) => mockUpdate(...args),
}));

// Mock ActionButton so we can capture and invoke the passed `onClick` even when disabled
let capturedOnClick: any = null;
jest.mock('../../src/components/ActionButton', () => ({
  __esModule: true,
  default: (props: any) => {
    capturedOnClick = props.onClick;
    const React = require('react');
    return React.createElement(
      'button',
      {
        onClick: () => props.onClick && props.onClick(),
        disabled: props.disabled,
        type: 'button',
      },
      props.text || 'button'
    );
  },
}));

import ResetPasswordPage from '../../src/pages/ResetPasswordPage';

describe('ResetPasswordPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // default hook values (not valid by default)
    usePasswordForm.mockReturnValue({
      password: '',
      setPassword: mockSetPassword,
      submitting: false,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: '',
      confirmError: false,
      passwordValid: false,
    });
  });

  it('does nothing when password rules not met (button disabled)', async () => {
    usePasswordForm.mockReturnValueOnce({
      password: 'short', // too short
      setPassword: mockSetPassword,
      submitting: false,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: '', // missing email
      confirmError: false,
    });

    render(<ResetPasswordPage />);

    const btn = screen.getByRole('button', { name: 'Set New Password' });
    expect(btn).toBeInTheDocument();
    expect(btn).toBeDisabled();

    fireEvent.click(btn);
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('does nothing when already submitting', async () => {
    usePasswordForm.mockReturnValueOnce({
      password: 'GoodPass1!',
      setPassword: mockSetPassword,
      submitting: true,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: 'me@example.com',
      confirmError: false,
    });

    render(<ResetPasswordPage />);

    const btn = screen.getByRole('button', { name: 'Set New Password' });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('calls updatePasswordForEmail and navigates on success', async () => {
    const email = "user@example.com";
    const password = 'GoodPass1!';

    usePasswordForm.mockReturnValueOnce({
      password,
      setPassword: mockSetPassword,
      submitting: false,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: email,
      confirmError: false,
      passwordValid: true,
    });

    mockUpdate.mockResolvedValueOnce({ success: true, data: { ok: true } });

    render(<ResetPasswordPage />);

    const btn = screen.getByRole('button', { name: 'Set New Password' });
    expect(btn).toBeEnabled();

    fireEvent.click(btn);

    await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith(email, password));
    // setSubmitting called true then false
    expect(mockSetSubmitting).toHaveBeenCalled();
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login/reset-done'));
  });

  it('logs error when update fails and does not navigate', async () => {
    const email = "fail@example.com";
    const password = 'GoodPass1!';

    usePasswordForm.mockReturnValueOnce({
      password,
      setPassword: mockSetPassword,
      submitting: false,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: email,
      confirmError: false,
      passwordValid: true,
    });

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    mockUpdate.mockResolvedValueOnce({ success: false, error: 'some error' });

    render(<ResetPasswordPage />);

    const btn = screen.getByRole('button', { name: 'Set New Password' });
    fireEvent.click(btn);

    await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith(email, password));
    await waitFor(() => expect(consoleErrorSpy).toHaveBeenCalled());
    // ensure navigation not called
    expect(mockNavigate).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('is disabled when confirm error present', async () => {
    usePasswordForm.mockReturnValueOnce({
      password: 'GoodPass1!',
      setPassword: mockSetPassword,
      submitting: false,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: 'me@example.com',
      confirmError: true,
      passwordValid: true,
    });

    render(<ResetPasswordPage />);
    const btn = screen.getByRole('button', { name: 'Set New Password' });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('is disabled when password valid flag is false even with email present', async () => {
    usePasswordForm.mockReturnValueOnce({
      password: 'Weak',
      setPassword: mockSetPassword,
      submitting: false,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: 'me@example.com',
      confirmError: false,
      passwordValid: false,
    });

    render(<ResetPasswordPage />);
    const btn = screen.getByRole('button', { name: 'Set New Password' });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('evaluates email length branch when prior conditions true (email empty)', async () => {
    usePasswordForm.mockReturnValueOnce({
      password: 'SomePass1!',
      setPassword: mockSetPassword,
      submitting: false,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: '',
      confirmError: false,
      passwordValid: true,
    });

    render(<ResetPasswordPage />);
    const btn = screen.getByRole('button', { name: 'Set New Password' });
    expect(btn).toBeDisabled();
    // ensure the onClick handler's early-return branch runs even when button is disabled
    // capturedOnClick is set by our ActionButton mock above
    expect(capturedOnClick).toBeTruthy();
    await capturedOnClick();
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('evaluates submitting branch when prior conditions true (submitting true)', async () => {
    usePasswordForm.mockReturnValueOnce({
      password: 'SomePass1!',
      setPassword: mockSetPassword,
      submitting: true,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: 'me@example.com',
      confirmError: false,
      passwordValid: true,
    });

    render(<ResetPasswordPage />);
    const btn = screen.getByRole('button', { name: 'Set New Password' });
    expect(btn).toBeDisabled();
    expect(capturedOnClick).toBeTruthy();
    await capturedOnClick();
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('logs error when update returns falsy (null/undefined) and does not navigate', async () => {
    const email = 'ghost@example.com';
    const password = 'GoodPass1!';

    usePasswordForm.mockReturnValueOnce({
      password,
      setPassword: mockSetPassword,
      submitting: false,
      setSubmitting: mockSetSubmitting,
      emailFromUrl: email,
      confirmError: false,
      passwordValid: true,
    });

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    mockUpdate.mockResolvedValueOnce(null);

    render(<ResetPasswordPage />);

    const btn = screen.getByRole('button', { name: 'Set New Password' });
    expect(btn).toBeEnabled();
    fireEvent.click(btn);

    await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith(email, password));
    await waitFor(() => expect(consoleErrorSpy).toHaveBeenCalled());
    expect(mockNavigate).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });
});
