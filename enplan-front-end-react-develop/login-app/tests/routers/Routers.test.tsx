import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock all page components imported by the router so tests are isolated
jest.mock('../../src/pages/LoginPage', () => ({ __esModule: true, default: () => <div>LoginPageMock</div> }));
jest.mock('../../src/pages/SsoProviderSelectionPage', () => ({ __esModule: true, default: () => <div>SsoProviderSelectionPageMock</div> }));
jest.mock('../../src/pages/InvitationPage', () => ({ __esModule: true, default: () => <div>InvitationPageMock</div> }));
jest.mock('../../src/pages/SetPasswordPage', () => ({ __esModule: true, default: () => <div>SetPasswordPageMock</div> }));
jest.mock('../../src/pages/DonePage', () => ({ __esModule: true, default: () => <div>DonePageMock</div> }));
jest.mock('../../src/pages/LoginWithPassword', () => ({ __esModule: true, default: () => <div>LoginWithPasswordMock</div> }));
jest.mock('../../src/pages/ForgotPasswordPage', () => ({ __esModule: true, default: () => <div>ForgotPasswordPageMock</div> }));
jest.mock('../../src/pages/ResetPasswordPage', () => ({ __esModule: true, default: () => <div>ResetPasswordPageMock</div> }));
jest.mock('../../src/pages/ResetDonePage', () => ({ __esModule: true, default: () => <div>ResetDonePageMock</div> }));
// Additional page mocks present in Routers.tsx but not previously mocked
jest.mock('../../src/pages/AuthenticationFailed', () => ({ __esModule: true, default: () => <div>AuthenticationFailedMock</div> }));
jest.mock('../../src/pages/QrCodeSetupPage', () => ({ __esModule: true, default: () => <div>QrCodeSetupPageMock</div> }));
jest.mock('../../src/pages/AuthenticatorOtpPage', () => ({ __esModule: true, default: () => <div>AuthenticatorOtpPageMock</div> }));
jest.mock('../../src/pages/EmailOtpPage', () => ({ __esModule: true, default: () => <div>EmailOtpPageMock</div> }));

// Import Router after mocks so the module picks up mocked components
import Router from '../../src/routers/Routers';

describe('Routers component', () => {
  const renderWithPath = (path: string) => render(
    <MemoryRouter initialEntries={[path]}>
      <Router />
    </MemoryRouter>
  );

  test('renders ForgotPasswordPage for /forgot-password', () => {
    renderWithPath('/login/forgot-password');
    expect(screen.getByText('ForgotPasswordPageMock')).toBeInTheDocument();
  });

  test('renders SetPasswordPage for /set-password', () => {
    renderWithPath('/login/set-password');
    expect(screen.getByText('SetPasswordPageMock')).toBeInTheDocument();
  });

  test('renders ResetPasswordPage for /reset-password', () => {
    renderWithPath('/login/reset-password');
    expect(screen.getByText('ResetPasswordPageMock')).toBeInTheDocument();
  });

  test('renders ResetDonePage for /reset-done', () => {
    renderWithPath('/login/reset-done');
    expect(screen.getByText('ResetDonePageMock')).toBeInTheDocument();
  });

  test('renders DonePage for /done', () => {
    renderWithPath('/login/done');
    expect(screen.getByText('DonePageMock')).toBeInTheDocument();
  });

  test('renders InvitationPage for /invitation', () => {
    renderWithPath('/login/invitation');
    expect(screen.getByText('InvitationPageMock')).toBeInTheDocument();
  });

  test('renders SsoProviderSelectionPage for /sso-providers', () => {
    renderWithPath('/login/sso-providers');
    expect(screen.getByText('SsoProviderSelectionPageMock')).toBeInTheDocument();
  });

  test('renders LoginWithPassword for /login/registration', () => {
    renderWithPath('/login/registration');
    expect(screen.getByText('LoginWithPasswordMock')).toBeInTheDocument();
  });

  test('renders LoginPage for /login (wildcard should catch)', () => {
    renderWithPath('/login');
    expect(screen.getByText('LoginPageMock')).toBeInTheDocument();
  });

  test('renders LoginPage for unknown path (wildcard)', () => {
    renderWithPath('/login/some/unknown/path');
    expect(screen.getByText('LoginPageMock')).toBeInTheDocument();
  });

  test('renders AuthenticationFailed for /login/authentication-failed', () => {
    renderWithPath('/login/authentication-failed');
    expect(screen.getByText('AuthenticationFailedMock')).toBeInTheDocument();
  });

  test('renders QrCodeSetupPage for /login/2fa-qr', () => {
    renderWithPath('/login/2fa-qr');
    expect(screen.getByText('QrCodeSetupPageMock')).toBeInTheDocument();
  });

  test('renders AuthenticatorOtpPage for /login/2fa-verify', () => {
    renderWithPath('/login/2fa-verify');
    expect(screen.getByText('AuthenticatorOtpPageMock')).toBeInTheDocument();
  });

  test('renders EmailOtpPage for /login/email-otp', () => {
    renderWithPath('/login/email-otp');
    expect(screen.getByText('EmailOtpPageMock')).toBeInTheDocument();
  });

  test('renders LoginPage for root-like catch-all /*', () => {
    renderWithPath('/login/');
    expect(screen.getByText('LoginPageMock')).toBeInTheDocument();
  });

  test('Router module exports a component and handles trailing/query/hash variations', () => {
    // basic runtime type check
    expect(typeof Router).toBe('function');

    // variations that still should resolve to the same route elements
    const variations = [
      '/login/forgot-password/',
      '/login/set-password?token=abc',
      '/login/reset-password#step1',
      '/login/reset-done/',
      '/login/done?x=1',
      '/login/invitation/',
      '/login/sso-providers/?a=1',
      '/login#section',
    ];

    variations.forEach((p) => {
      renderWithPath(p);
    });

    // final sanity assertions for a couple of routes rendered above
    expect(screen.getByText('ForgotPasswordPageMock')).toBeInTheDocument();
    expect(screen.getByText('SetPasswordPageMock')).toBeInTheDocument();
  });
});
