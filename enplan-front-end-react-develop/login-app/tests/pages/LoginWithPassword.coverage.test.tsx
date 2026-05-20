import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';

// icon helper used by component
jest.mock('commonApp/iconUtils', () => jest.fn((s) => `/icons/${s}`));

// mock ENPL logo
jest.mock('commonApp/common', () => ({ ENPLLogo: ({ height, ariaLabel }: any) => <div data-testid="enpl-logo" aria-label={ariaLabel} style={{ height }} /> }));

// TextField used in the invitation variant
jest.mock('commonApp/TextField', () => ({
  __esModule: true,
  default: ({ label, value, onChange, inputProps, ...props }: any) => {
    const testId = props['data-testid'] || (label === 'Email' ? 'login-with-password-email' : 'text-field');
    return (
      <div>
        <label>{label}</label>
        <input
          data-testid={testId}
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          {...inputProps}
        />
      </div>
    );
  },
}));

// Ensure ActionButton renders a simple button we can interact with
jest.mock('commonApp/ActionButton', () => ({
  __esModule: true,
  default: ({ text, onClick, disabled }: any) => (
    <button data-testid="action-button" disabled={disabled} onClick={onClick}>{text}</button>
  ),
}));

import LoginWithPassword from '../../src/pages/LoginWithPassword';

describe('LoginWithPassword (invitation) coverage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders invitation UI', () => {
    render(<LoginWithPassword />);
    expect(screen.getByText('Send an Invitation')).toBeInTheDocument();
    expect(screen.getByTestId('login-with-password-email')).toBeInTheDocument();
    expect(screen.getByTestId('action-button')).toBeInTheDocument();
  });

  test('Continue is disabled when email empty', () => {
    render(<LoginWithPassword />);
    const btn = screen.getByTestId('action-button') as HTMLButtonElement;
    expect(btn).toBeDisabled();
  });

  test('clicking disabled Continue does not call invitation API', async () => {
    const axiosModule = require('axios');
    const postSpy = jest.spyOn(axiosModule, 'post').mockResolvedValue({ data: {} });

    render(<LoginWithPassword />);
    const btn = screen.getByTestId('action-button');
    expect(btn).toBeDisabled();

    await act(async () => {
      fireEvent.click(btn);
    });

    expect(postSpy).not.toHaveBeenCalled();
    postSpy.mockRestore();
  });

  test('invitation API called with provided email and trims trailing slash from env', async () => {
    const axiosModule = require('axios');
    const postSpy = jest.spyOn(axiosModule, 'post').mockResolvedValue({ data: {} });

    const prev = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://env.example/';

    render(<LoginWithPassword />);
    const input = screen.getByTestId('login-with-password-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'invite@me.com' } });
    const btn = screen.getByTestId('action-button');

    await act(async () => {
      fireEvent.click(btn);
    });

    const expectedUrl = `${process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL.replace(/\/$/, '')}/api/notification/smtp/send-invitation`;
    await waitFor(() => expect(postSpy).toHaveBeenCalledWith(expectedUrl, null, { params: { toEmail: 'invite@me.com' } }));

    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = prev;
    postSpy.mockRestore();
  });

  test('invitation API failure logs error', async () => {
    const axiosModule = require('axios');
    const postSpy = jest.spyOn(axiosModule, 'post').mockRejectedValue(new Error('fail'));
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(<LoginWithPassword />);
    const input = screen.getByTestId('login-with-password-email') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'bad@me.com' } });
    const btn = screen.getByTestId('action-button');

    await act(async () => {
      fireEvent.click(btn);
    });

    await waitFor(() => expect(errSpy).toHaveBeenCalled());
    postSpy.mockRestore();
    errSpy.mockRestore();
  });

  test('interval callback executes when timers advance', () => {
    jest.useFakeTimers();
    const clearSpy = jest.spyOn(window, 'clearInterval');
    const { unmount } = render(<LoginWithPassword />);
    jest.advanceTimersByTime(4000);
    unmount();
    expect(clearSpy).toHaveBeenCalled();
    clearSpy.mockRestore();
    jest.useRealTimers();
  });
});
