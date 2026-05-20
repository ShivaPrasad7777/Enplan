import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';

// Import component under test (match other tests' import style)
// Mock sso service which SsoCallback calls (handleSsoRedirect)
const mockHandleSsoRedirect = jest.fn();
jest.mock('../../../login-app/src/services/ssoProviderService', () => ({
  __esModule: true,
  default: { fetchSsoProviders: jest.fn(), handleSsoRedirect: (...args: any[]) => mockHandleSsoRedirect(...args) },
}));

// Import component under test after mocks are in place
const SsoCallback = require('../../../login-app/src/pages/SsoCallback').default;

// Mock useNavigate from react-router-dom like other tests
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...(jest.requireActual('react-router-dom') as any),
  useNavigate: () => mockNavigate,
}));

describe('SsoCallback page', () => {
  const originalEnv = process.env;
  const origDispatch = window.dispatchEvent;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };

    // restore window defaults
    Object.defineProperty(window, 'opener', { value: null, configurable: true });
    Object.defineProperty(window, 'parent', { value: window, configurable: true });
    Object.defineProperty(window, 'top', { value: window, configurable: true });
    // override location object entirely to avoid jsdom navigation not-implemented errors
    const fakeLocation: any = { href: 'http://localhost/', pathname: '/callback', origin: 'http://localhost' };
    Object.defineProperty(window, 'location', { configurable: true, value: fakeLocation });

    // ensure dispatchEvent default works
    window.dispatchEvent = origDispatch;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('performs post-login side effects and sets top.location when everything succeeds', async () => {
    // arrange: handleSsoRedirect resolves
    mockHandleSsoRedirect.mockResolvedValueOnce(undefined);

    // create fake targets
    const opener = { postMessage: jest.fn(), closed: false } as any;
    const parent = { postMessage: jest.fn(), closed: false } as any;
    const top = { postMessage: jest.fn(), closed: false, location: { href: '' } } as any;

    Object.defineProperty(window, 'opener', { value: opener, configurable: true });
    Object.defineProperty(window, 'parent', { value: parent, configurable: true });
    Object.defineProperty(window, 'top', { value: top, configurable: true });

    const dispatchSpy = jest.spyOn(window, 'dispatchEvent');

    render(<SsoCallback />);

    await waitFor(() => expect(mockHandleSsoRedirect).toHaveBeenCalled());

    // adminOrigin default should be used when no env var is set
    expect(top.location.href).toBe('https://localhost:3000/admin');

    // events and postMessage should have been called
    expect(dispatchSpy).toHaveBeenCalled();
    expect(opener.postMessage).toHaveBeenCalledWith({ type: 'login-success' }, expect.any(String));
    expect(parent.postMessage).toHaveBeenCalledWith({ type: 'login-success' }, expect.any(String));
    expect(top.postMessage).toHaveBeenCalledWith({ type: 'login-success' }, expect.any(String));
  });

  it('falls back to navigate when setting top.location.href throws, and handles navigate errors', async () => {
    mockHandleSsoRedirect.mockResolvedValueOnce(undefined);

    // top whose location assignment throws
    const top = { postMessage: jest.fn(), closed: false } as any;
    // create location with setter that throws
    Object.defineProperty(top, 'location', {
      configurable: true,
      get: () => ({
        set href(_v: string) {
          throw new Error('cannot set top location');
        },
      }),
    });

    const opener = { postMessage: jest.fn(), closed: false } as any;
    Object.defineProperty(window, 'opener', { value: opener, configurable: true });
    Object.defineProperty(window, 'parent', { value: window, configurable: true });
    Object.defineProperty(window, 'top', { value: top, configurable: true });

    // make navigate throw to exercise inner catch
    mockNavigate.mockImplementationOnce(() => {
      throw new Error('navigate failed');
    });

    render(<SsoCallback />);

    await waitFor(() => expect(mockHandleSsoRedirect).toHaveBeenCalled());

    // navigate should have been invoked as fallback despite throwing
    expect(mockNavigate).toHaveBeenCalledWith('/admin');
  });

  it('uses REACT_APP_ADMIN_API_URL when valid and constructs proper origin', async () => {
    process.env.REACT_APP_ADMIN_API_URL = 'https://admin.example.com:4567/some/path';
    mockHandleSsoRedirect.mockResolvedValueOnce(undefined);

    const top: any = { postMessage: jest.fn(), closed: false, location: { href: '' } };
    Object.defineProperty(window, 'top', { value: top, configurable: true });
    Object.defineProperty(window, 'opener', { value: null, configurable: true });
    Object.defineProperty(window, 'parent', { value: window, configurable: true });

    render(<SsoCallback />);

    await waitFor(() => expect(mockHandleSsoRedirect).toHaveBeenCalled());

    expect(top.location.href).toBe('https://admin.example.com:4567/admin');
  });

  it('displays an error when handleSsoRedirect rejects', async () => {
    mockHandleSsoRedirect.mockRejectedValueOnce(new Error('auth failed'));

    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<SsoCallback />);

    await waitFor(() => expect(mockHandleSsoRedirect).toHaveBeenCalled());

    expect(consoleError).toHaveBeenCalledWith('SSO callback failed', expect.any(Error));
    consoleError.mockRestore();
  });

  it('continues when localStorage.setItem throws and ignores dispatchEvent errors', async () => {
    mockHandleSsoRedirect.mockResolvedValueOnce(undefined);

    // make localStorage.setItem throw
    const origSetItem = window.localStorage.setItem;
    window.localStorage.setItem = jest.fn(() => { throw new Error('ls err'); });

    // make dispatchEvent throw to exercise its catch block
    window.dispatchEvent = jest.fn(() => { throw new Error('dispatch err'); }) as any;

    const top: any = { postMessage: jest.fn(), closed: false, location: { href: '' } };
    Object.defineProperty(window, 'top', { value: top, configurable: true });
    Object.defineProperty(window, 'opener', { value: { postMessage: jest.fn(), closed: false }, configurable: true });
    Object.defineProperty(window, 'parent', { value: window, configurable: true });

    render(<SsoCallback />);

    await waitFor(() => expect(mockHandleSsoRedirect).toHaveBeenCalled());

    // top still assigned even though localStorage and dispatch threw
    expect(top.location.href).toBe('https://localhost:3000/admin');

    // restore
    window.localStorage.setItem = origSetItem;
    window.dispatchEvent = origDispatch;
  });

  it('skips postMessage when target is closed or null and handles postMessage throwing', async () => {
    mockHandleSsoRedirect.mockResolvedValueOnce(undefined);

    // opener closed -> should not call postMessage
    const opener = { postMessage: jest.fn(() => { throw new Error('post failed'); }), closed: true } as any;
    const parent = { postMessage: jest.fn(), closed: false } as any;
    const top = { postMessage: jest.fn(), closed: false, location: { href: '' } } as any;

    Object.defineProperty(window, 'opener', { value: opener, configurable: true });
    Object.defineProperty(window, 'parent', { value: parent, configurable: true });
    Object.defineProperty(window, 'top', { value: top, configurable: true });

    render(<SsoCallback />);

    await waitFor(() => expect(mockHandleSsoRedirect).toHaveBeenCalled());

    // opener closed so not called
    expect(opener.postMessage).not.toHaveBeenCalled();
    // parent and top should be attempted
    expect(parent.postMessage).toHaveBeenCalled();
    expect(top.postMessage).toHaveBeenCalled();
  });
});
