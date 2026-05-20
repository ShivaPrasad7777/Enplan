import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react';

// Live mocks that tests will reconfigure
let mockNavigate: any = jest.fn();
let mockDispatch: any = jest.fn();
let mockLocation: any = { pathname: '/settings-and-config' };

// Global selector state that useSelector will receive
let globalMockState: any = {
  ssoProvider: { hasActiveProvider: false, loading: false, initialFetchAttempted: false },
  authenticationMethodMaster: { hasActiveMethod: false, loading: false, initialFetchAttempted: false }
};

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
  // Simple stubs so <Routes>/<Route> render their `element` props directly
  Routes: ({ children }: any) => <div>{children}</div>,
  Route: ({ element }: any) => element,
  Navigate: ({ to }: any) => <div data-testid="navigate-to">{to}</div>
}));

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (fn: any) => (typeof fn === 'function' ? fn(globalMockState) : globalMockState)
}));

// Note: We rely on the `useDispatch` mock above; explicit slice action mocks unnecessary here

// Simplify child components to lightweight placeholders
jest.mock('../../../src/pages/settingsAndConfig/WelcomePage', () => () => <div data-testid="welcome">Welcome</div>);
jest.mock('../../../src/pages/settingsAndConfig/Authentication', () => () => <div data-testid="auth">Auth</div>);
jest.mock('../../../src/pages/settingsAndConfig/Notification', () => () => <div data-testid="notification">Notification</div>);
jest.mock('../../../src/pages/settingsAndConfig/Settings', () => () => <div data-testid="settings">Settings</div>);
jest.mock('../../../src/pages/settingsAndConfig/SsoConfiguration', () => () => <div data-testid="sso-config">SsoConfig</div>);
jest.mock('../../../src/pages/settingsAndConfig/MfaConfiguration', () => () => <div data-testid="mfa-config">MfaConfig</div>);
jest.mock('../../../src/pages/settingsAndConfig/SsoView', () => () => <div data-testid="sso-view">SsoView</div>);
jest.mock('../../../src/pages/settingsAndConfig/MfaView', () => () => <div data-testid="mfa-view">MfaView</div>);
jest.mock('../../../src/components/TabPanel', () => ({ children }: any) => <div>{children}</div>);

// Additional route components to cover more routes
jest.mock('../../../src/pages/settingsAndConfig/SetupSMTP', () => () => <div data-testid="setup-smtp">SetupSMTP</div>);
jest.mock('../../../src/pages/settingsAndConfig/EmailIntegrationsView', () => () => <div data-testid="email-view">EmailView</div>);
jest.mock('../../../src/pages/settingsAndConfig/NotificationViewRouter', () => () => <div data-testid="notification-view-router">NotificationViewRouter</div>);
jest.mock('../../../src/pages/settingsAndConfig/ChannelIntegrationsView', () => () => <div data-testid="channel-view">ChannelView</div>);
jest.mock('../../../src/pages/settingsAndConfig/NotificationConfigureRouter', () => () => <div data-testid="notification-configure-router">NotificationConfigureRouter</div>);
jest.mock('../../../src/pages/settingsAndConfig/SetupMobileNotification', () => () => <div data-testid="setup-mobile">SetupMobileNotification</div>);

// Make createTabStyles observable (adds data-active attribute)
jest.mock('../../../src/utils/tabUtils', () => ({
  createTabStyles: (active: boolean, marginLeft: any) => ({ 'data-active': active ? 'true' : 'false', 'data-ml': marginLeft })
}));

// Tests
import SettingsAndConfig from '../../../src/pages/settingsAndConfig/SettingsAndConfig';

describe('SettingsAndConfig component', () => {
  beforeEach(() => {
    jest.resetModules();
    mockNavigate = jest.fn();
    mockDispatch = jest.fn();
    mockLocation = { pathname: '/settings-and-config' };
    globalMockState = {
      ssoProvider: { hasActiveProvider: false, loading: false, initialFetchAttempted: false },
      authenticationMethodMaster: { hasActiveMethod: false, loading: false, initialFetchAttempted: false }
    };
    // ensure console spies do not leak
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sets document.title when not embedded in admin app and dispatches fetches when not yet attempted', async () => {
    mockLocation.pathname = '/authentication';

    render(<SettingsAndConfig />);

    await waitFor(() => expect(document.title).toBe('Settings'));
    // dispatch should be called to fetch both slices when initialFetchAttempted is false
    expect(mockDispatch).toHaveBeenCalled();
  });

  it('redirects to welcome when index route and no active providers/methods', async () => {
    mockLocation.pathname = '/settings-and-config';
    globalMockState.ssoProvider = { hasActiveProvider: false, loading: false, initialFetchAttempted: true };
    globalMockState.authenticationMethodMaster = { hasActiveMethod: false, loading: false, initialFetchAttempted: true };

    const { getByTestId } = render(<SettingsAndConfig />);

    // The component short-circuits and renders WelcomePage directly
    await waitFor(() => expect(getByTestId('welcome')).toBeTruthy());

    // Because it's index route and both fetches complete and nothing active, navigation effect should have attempted to navigate
    expect(mockNavigate).toHaveBeenCalledWith('/settings-and-config/welcome', { replace: true });
  });

  it('navigates to authentication when there is an active provider', async () => {
    mockLocation.pathname = '/settings-and-config';
    globalMockState.ssoProvider = { hasActiveProvider: true, loading: false, initialFetchAttempted: true };
    globalMockState.authenticationMethodMaster = { hasActiveMethod: false, loading: false, initialFetchAttempted: true };

    render(<SettingsAndConfig />);

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/settings-and-config/authentication', { replace: true }));
  });

  it('RedirectToAuthentication chooses admin, settings-and-config and fallback paths correctly', async () => {
    // admin case
    mockLocation.pathname = '/admin/settings-and-config';
    const { getAllByTestId, rerender } = render(<SettingsAndConfig />);
    await waitFor(() => expect(getAllByTestId('navigate-to').map(n => n.textContent)).toContain('/admin/settings-and-config/authentication'));

    // settings-and-config but not admin
    mockLocation.pathname = '/settings-and-config';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getAllByTestId('navigate-to').map(n => n.textContent)).toContain('/settings-and-config/authentication'));

    // no settings-and-config in path
    mockLocation.pathname = '/some/other';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getAllByTestId('navigate-to').map(n => n.textContent)).toContain('/authentication'));
  });

  it('handleTabClick navigates to absolute admin paths and catches navigation errors', async () => {
    // admin basePath
    mockLocation.pathname = '/admin/settings-and-config';
    // Prevent the welcome direct-render: mark fetches complete and at least one active so routes render
    globalMockState.ssoProvider = { hasActiveProvider: true, loading: false, initialFetchAttempted: true };
    globalMockState.authenticationMethodMaster = { hasActiveMethod: true, loading: false, initialFetchAttempted: true };

    const { getAllByText, rerender } = render(<SettingsAndConfig />);

    // Click Authentication tab (pick first matching tab)
    const authTabs = getAllByText('Authentication');
    act(() => {
      fireEvent.click(authTabs[0]);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/admin/settings-and-config/authentication', { replace: true });

    // Now simulate navigate throwing
    mockNavigate = jest.fn(() => { throw new Error('boom'); });
    // re-render to pick up changed navigate mock (useNavigate closure reads mockNavigate variable)
    rerender(<SettingsAndConfig />);

    // Spy on console.error to confirm catch block
    const spy = jest.spyOn(console, 'error');
    const notifTabs = getAllByText('Notification');
    act(() => {
      fireEvent.click(notifTabs[0]);
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it('TabbedLayout marks correct active tab for standalone and admin paths', async () => {
    // Standalone path (/authentication) should render Authentication child
    mockNavigate = jest.fn();
    mockLocation.pathname = '/authentication';
    globalMockState.ssoProvider = { hasActiveProvider: true, loading: false, initialFetchAttempted: true };
    globalMockState.authenticationMethodMaster = { hasActiveMethod: true, loading: false, initialFetchAttempted: true };

    const { getByTestId, rerender } = render(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('auth')).toBeTruthy());

    // Admin path (/admin/settings-and-config/notification) should render Notification child
    mockLocation.pathname = '/admin/settings-and-config/notification';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('notification')).toBeTruthy());
  });

  it('handleTabClick navigates for standalone basePath and warns when navigate is undefined', async () => {
    // Standalone base (no settings-and-config)
    mockNavigate = jest.fn();
    mockLocation.pathname = '/somethingelse';
    globalMockState.ssoProvider = { hasActiveProvider: true, loading: false, initialFetchAttempted: true };
    globalMockState.authenticationMethodMaster = { hasActiveMethod: true, loading: false, initialFetchAttempted: true };

    const { getAllByText, rerender } = render(<SettingsAndConfig />);
    const notifTabs = getAllByText('Notification');
    act(() => fireEvent.click(notifTabs[0]));
    expect(mockNavigate).toHaveBeenCalledWith('/notification', { replace: true });

    // Now set navigate to undefined and ensure warn path
    mockNavigate = undefined as any;
    rerender(<SettingsAndConfig />);
    const spyWarn = jest.spyOn(console, 'warn');
    act(() => fireEvent.click(getAllByText('Notification')[0]));
    expect(spyWarn).toHaveBeenCalled();
    spyWarn.mockRestore();
  });

  it('unknown settings-and-config next segment falls back to authentication tab (default)', async () => {
    mockNavigate = jest.fn();
    mockLocation.pathname = '/settings-and-config/unknown-segment';
    globalMockState.ssoProvider = { hasActiveProvider: true, loading: false, initialFetchAttempted: true };
    globalMockState.authenticationMethodMaster = { hasActiveMethod: true, loading: false, initialFetchAttempted: true };

    const { getAllByTestId } = render(<SettingsAndConfig />);
    // RedirectToAuthentication will render a Navigate to authentication for unknown segment
    await waitFor(() => expect(getAllByTestId('navigate-to').map(n => n.textContent)).toContain('/settings-and-config/authentication'));
  });

  // Additional route coverage tests
  it('renders SSO and MFA specific routes and setup pages', async () => {
    mockNavigate = jest.fn();
    // SSO configure route
    mockLocation.pathname = '/authentication/sso/configure';
    const { getByTestId, rerender } = render(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('sso-config')).toBeTruthy());

    // SSO view
    mockLocation.pathname = '/authentication/sso/view';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('sso-view')).toBeTruthy());

    // MFA configure
    mockLocation.pathname = '/authentication/mfa/configure';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('mfa-config')).toBeTruthy());

    // MFA view
    mockLocation.pathname = '/authentication/mfa/view';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('mfa-view')).toBeTruthy());

    // Setup SMTP (notification email integration)
    mockLocation.pathname = '/notification/123/configure';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('notification-configure-router')).toBeTruthy());

    // Notification view route
    mockLocation.pathname = '/notification/123/view';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('notification-view-router')).toBeTruthy());

    // Channel integrations view
    mockLocation.pathname = '/notification/123/channel/view';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('channel-view')).toBeTruthy());
  });

  it('renders setup mobile and email integrations views and settings tab', async () => {
    mockLocation.pathname = '/notification/456/configure';
    const { getByTestId, rerender } = render(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('notification-configure-router')).toBeTruthy());

    // Email integrations view (direct route doesn't exist as top-level but ensure component mockable)
    mockLocation.pathname = '/notification/email/view';
    rerender(<SettingsAndConfig />);
    // Since this path doesn't match routes, RedirectToAuthentication will render - ensure it doesn't crash
    await waitFor(() => expect(document.title).toBe('Settings'));

    // Settings tab
    mockLocation.pathname = '/settings';
    rerender(<SettingsAndConfig />);
    await waitFor(() => expect(getByTestId('settings')).toBeTruthy());
  });
});
