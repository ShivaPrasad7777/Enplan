import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Import the page directly (relative path used in other tests)
import SsoProviderSelectionPage from '../../../login-app/src/pages/SsoProviderSelectionPage';

// Mocks used across tests
const mockNavigate = jest.fn();
const mockDispatch = jest.fn();

jest.mock('react-router-dom', () => ({
  ...(jest.requireActual('react-router-dom') as any),
  useNavigate: () => mockNavigate,
}));

jest.mock('react-redux', () => ({
  ...(jest.requireActual('react-redux') as any),
  useDispatch: () => mockDispatch,
  useSelector: (fn: any) => '',
}));

// Mock utility functions and components used by the page
jest.mock('../../../login-app/src/services/ssoProviderService', () => ({
  fetchSsoProviders: jest.fn(),
  authorizeProvider: jest.fn(),
  navigateToAuthorize: jest.fn(),
  authenticateWithCode: jest.fn(),
}));

jest.mock('../../../login-app/src/services/authSaveService', () => ({
  saveMinimalUser: jest.fn(),
}));

jest.mock('../../../login-app/src/services/userFetchService', () => ({
  fetchUserByEmail: jest.fn(),
}));

jest.mock('../../../login-app/src/utils/resolveAdminHost', () => ({
  __esModule: true,
  default: jest.fn(() => 'https://admin.example'),
}));

jest.mock('commonApp/common', () => ({ ENPLLogo: () => <div>ENPLLogo</div> }));
jest.mock('commonApp/iconUtils', () => (src: string) => src);
jest.mock('../../../login-app/src/icons/GoogleLogo', () => () => <svg data-testid="google-logo" />);
jest.mock('../../../login-app/src/icons/MicrosoftLogo', () => () => <svg data-testid="ms-logo" />);

// use real ActionButton appearance not needed; mock minimal
jest.mock('../../../login-app/src/components/ActionButton', () => (props: any) => (
  <button onClick={props.onClick}>{props.text}</button>
));

const { fetchSsoProviders, authorizeProvider, navigateToAuthorize, authenticateWithCode } = require('../../../login-app/src/services/ssoProviderService');
const { saveMinimalUser } = require('../../../login-app/src/services/authSaveService');
const { fetchUserByEmail } = require('../../../login-app/src/services/userFetchService');
const resolveAdminHost = require('../../../login-app/src/utils/resolveAdminHost').default;

describe('SsoProviderSelectionPage (extra)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // ensure location and history are controllable
    // replace window.location with writable object
    // @ts-ignore
    delete (window as any).location;
    // @ts-ignore
    window.location = { href: '', search: '', pathname: '/', assign: jest.fn() };
    // spy on history.replaceState to detect cleanup
    jest.spyOn(window.history, 'replaceState').mockImplementation(() => {});
  });

  afterEach(() => {
    // restore location if necessary (JSDOM will reset between tests)
  });

  it('shows no providers message when fetch returns none and navigation links work', async () => {
    (fetchSsoProviders as jest.Mock).mockResolvedValueOnce([]);

    render(<SsoProviderSelectionPage />);

    await waitFor(() => expect(fetchSsoProviders).toHaveBeenCalled());

    expect(screen.getByText('No Single Sign-On providers are available.')).toBeInTheDocument();

    // Click "click here" should navigate to '/'
    const clickHere = screen.getByText('click here');
    fireEvent.click(clickHere);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('password link dispatches email when email present in querystring', async () => {
    (fetchSsoProviders as jest.Mock).mockResolvedValueOnce([]);
    // set email in query string
    window.location.search = '?email=test%40a.com';

    render(<SsoProviderSelectionPage />);

    await waitFor(() => expect(fetchSsoProviders).toHaveBeenCalled());

    const pwLink = screen.getByText('Password');
    fireEvent.click(pwLink);

    expect(mockDispatch).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login-with-password');
  });

  it('renders provider buttons and uses authorizeProvider redirect when authorizationUrl present', async () => {
    (fetchSsoProviders as jest.Mock).mockResolvedValueOnce([
      { provider_id: 'p1', name: 'Microsoft SSO', is_active: true, is_enable: true },
    ]);

    (authorizeProvider as jest.Mock).mockResolvedValueOnce({ authorizationUrl: 'https://auth.example' });

    render(<SsoProviderSelectionPage />);

    await waitFor(() => expect(fetchSsoProviders).toHaveBeenCalled());

    const btn = screen.getByText('Continue with Microsoft SSO');
    fireEvent.click(btn);

    await waitFor(() => {
      expect(authorizeProvider).toHaveBeenCalledWith('Microsoft SSO', 'test123');
      expect(window.location.href).toBe('https://auth.example');
    });
  });

  it('falls back to navigateToAuthorize when authorizeProvider throws', async () => {
    (fetchSsoProviders as jest.Mock).mockResolvedValueOnce([
      { provider_id: 'p2', name: 'Google SSO', is_active: true, is_enable: true },
    ]);

    (authorizeProvider as jest.Mock).mockImplementationOnce(() => { throw new Error('xhr fail'); });

    render(<SsoProviderSelectionPage />);

    await waitFor(() => expect(fetchSsoProviders).toHaveBeenCalled());

    const btn = screen.getByText('Continue with Google SSO');
    fireEvent.click(btn);

    await waitFor(() => expect(navigateToAuthorize).toHaveBeenCalledWith('Google SSO', 'test123'));
  });

  it('handles OAuth redirect success: authenticateWithCode -> saveMinimalUser -> redirect to admin and cleans up query', async () => {
    (fetchSsoProviders as jest.Mock).mockResolvedValueOnce([]);

    // set code and state in search so useEffect will trigger redirect handling
    window.location.search = '?code=thecode&state=provider:Microsoft';

    (authenticateWithCode as jest.Mock).mockResolvedValueOnce({ data: { success: true, firstName: 'F', lastName: 'L', email: 'u@example.com' } });
    (saveMinimalUser as jest.Mock).mockResolvedValueOnce({ success: true });

    render(<SsoProviderSelectionPage />);

    await waitFor(() => expect(authenticateWithCode).toHaveBeenCalledWith('Microsoft', 'thecode'));
    await waitFor(() => expect(saveMinimalUser).toHaveBeenCalledWith('F', 'L', 'u@example.com'));
    await waitFor(() => expect(resolveAdminHost).toHaveBeenCalled());
    await waitFor(() => expect(window.location.href).toBe('https://admin.example'));
    // cleanup should call replaceState
    expect(window.history.replaceState).toHaveBeenCalled();
  });

  it('navigates to authentication-failed when authenticate response not successful', async () => {
    (fetchSsoProviders as jest.Mock).mockResolvedValueOnce([]);
    window.location.search = '?code=thecode&state=provider:Google';

    (authenticateWithCode as jest.Mock).mockResolvedValueOnce({ data: { success: false } });

    render(<SsoProviderSelectionPage />);

    await waitFor(() => expect(authenticateWithCode).toHaveBeenCalled());
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/authentication-failed'));
  });

  it('handles SSO redirect error param by not proceeding and not navigating to success', async () => {
    (fetchSsoProviders as jest.Mock).mockResolvedValueOnce([]);
    window.location.search = '?code=thecode&error=someerror';

    const consoleWarn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    render(<SsoProviderSelectionPage />);

    await waitFor(() => expect(consoleWarn).toHaveBeenCalled());
    expect(mockNavigate).not.toHaveBeenCalledWith('/authentication-failed');

    consoleWarn.mockRestore();
  });
});
