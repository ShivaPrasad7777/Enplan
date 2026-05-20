import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react';

// Live mocks used by tests
let mockNavigate: any = jest.fn();
let mockDispatch: any = jest.fn();
let globalMockState: any = {
  ssoProvider: { providers: [], loading: false, initialFetchAttempted: false },
};

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (fn: any) => (typeof fn === 'function' ? fn(globalMockState) : globalMockState),
}));

// Base path used by navigation helpers in SsoView
jest.mock('../../src/pages/settingsAndConfig/shared/useBasePath', () => jest.fn(() => '/settings-and-config'));

// Simplified HeaderActions that exposes onSetup/onClose handlers as buttons
jest.mock('../../src/pages/settingsAndConfig/shared/HeaderActions', () => (props: any) => (
  <div>
    <button data-testid="setup-btn" onClick={props.onSetup}>setup</button>
    <button data-testid="close-btn" onClick={props.onClose}>close</button>
  </div>
));

// Ensure RightAction passed into HeaderBar renders
jest.mock('commonApp/HeaderBar', () => ({ RightAction }: any) => (<div>{RightAction}</div>));

// Mock ProvidersContainer so module resolution succeeds
jest.mock('commonApp/ProvidersContainer', () => ({ children }: any) => (<div data-testid="providers-container">{children}</div>));

// Mock validation notification hook so showError triggers window.alert
jest.mock('../../src/hooks/useValidationNotification', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    validationNotification: { open: true, variant: 'success', message: '' },
    showError: (msg: string) => window.alert(msg),
    close: jest.fn(),
  })),
}));

// Mock NotificationAlert (lazy loaded) so Suspense resolves synchronously in tests
jest.mock('commonApp/NotificationAlert', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="notification" data-variant={props.variant} data-title={props.title}>{props.message}</div>
  ),
}));

// Mock slice actions so dispatch calls are observable
jest.mock('../../src/store/Reducers/ssoProviderSlice', () => ({
  fetchSsoProviders: jest.fn(() => ({ type: 'FETCH_SSO' })),
  updateProviderEnable: jest.fn((p: any) => ({ type: 'UPDATE_PROVIDER', payload: p })),
}));

// toggle service used in handleToggle
jest.mock('../../src/services/ssoProviderSaveService', () => ({
  toggleSsoProviderEnable: jest.fn(),
}));

// Lightweight ProviderCard stub that calls onToggle/onEdit when its buttons are clicked
jest.mock('../../src/components/settingsAndConfig/ProviderCard', () => (props: any) => (
  <div data-testid={`provider-${props.provider.provider_id}`}>
    <button data-testid="provider-toggle" onClick={() => props.onToggle(props.provider.provider_id, !props.provider.is_active)}>toggle</button>
    <button data-testid="provider-edit" onClick={() => props.onEdit(props.provider.provider_id)}>edit</button>
  </div>
));

// Imports after mocks
import SsoView from '../../src/pages/settingsAndConfig/SsoView';
import { fetchSsoProviders, updateProviderEnable } from '../../src/store/Reducers/ssoProviderSlice';
import { toggleSsoProviderEnable } from '../../src/services/ssoProviderSaveService';

describe('SsoView component', () => {
  beforeEach(() => {
    jest.resetModules();
    mockNavigate = jest.fn();
    mockDispatch = jest.fn();
    globalMockState = {
      ssoProvider: { providers: [], loading: false, initialFetchAttempted: false },
    };
    // silence console during tests
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('dispatches fetchSsoProviders when not attempted and not loading', async () => {
    globalMockState.ssoProvider = { providers: [], loading: false, initialFetchAttempted: false };

    render(<SsoView />);

    await waitFor(() => expect(mockDispatch).toHaveBeenCalled());
    // Ensure fetchSsoProviders action creator was invoked by the component
    expect(fetchSsoProviders).toHaveBeenCalled();
  });

  it('renders loading state without ProviderCard when loading is true', async () => {
    globalMockState.ssoProvider = { providers: [{ provider_id: 'p1', is_active: true }], loading: true, initialFetchAttempted: true };
    const { queryByTestId } = render(<SsoView />);

    // While loading we should not render the provider card
    expect(queryByTestId('provider-p1')).toBeNull();
  });

  it('renders active ProviderCard and handles toggle success', async () => {
    globalMockState.ssoProvider = { providers: [{ provider_id: 'p1', is_active: true }], loading: false, initialFetchAttempted: true };
    // Make toggle succeed
    (toggleSsoProviderEnable as jest.Mock).mockResolvedValueOnce(undefined);

    const { getByTestId } = render(<SsoView />);

    const toggleBtn = getByTestId('provider-p1').querySelector('[data-testid="provider-toggle"]') as HTMLElement;
    expect(toggleBtn).toBeTruthy();

    await act(async () => {
      fireEvent.click(toggleBtn);
    });

    // Expect optimistic update dispatched
    expect(mockDispatch).toHaveBeenCalled();
    expect(updateProviderEnable).toHaveBeenCalled();
    // Expect backend toggle called with provider id and new enabled state (false)
    expect(toggleSsoProviderEnable).toHaveBeenCalledWith('p1', false);
  });

  it('reverts optimistic update and alerts on toggle failure', async () => {
    globalMockState.ssoProvider = { providers: [{ provider_id: 'p1', is_active: true }], loading: false, initialFetchAttempted: true };
    // Make toggle fail
    (toggleSsoProviderEnable as jest.Mock).mockRejectedValueOnce(new Error('fail'));

    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});

    const { getByTestId } = render(<SsoView />);
    const toggleBtn = getByTestId('provider-p1').querySelector('[data-testid="provider-toggle"]') as HTMLElement;

    await act(async () => {
      fireEvent.click(toggleBtn);
    });

    // First dispatch for optimistic update, second dispatch for revert
    await waitFor(() => expect(mockDispatch.mock.calls.length).toBeGreaterThanOrEqual(2));
    expect(alertSpy).toHaveBeenCalledWith('Failed to toggle provider: fail');
  });

  it('alerts with Unknown error when toggle rejects without message', async () => {
    globalMockState.ssoProvider = { providers: [{ provider_id: 'p1', is_active: true }], loading: false, initialFetchAttempted: true };
    // Reject with a plain object that has no message property
    (toggleSsoProviderEnable as jest.Mock).mockRejectedValueOnce({});

    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});

    const { getByTestId } = render(<SsoView />);
    const toggleBtn = getByTestId('provider-p1').querySelector('[data-testid="provider-toggle"]') as HTMLElement;

    await act(async () => {
      fireEvent.click(toggleBtn);
    });

    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('Failed to toggle provider: Unknown error'));
  });

  it('navigates to configure on edit and handles header setup/close actions', async () => {
    globalMockState.ssoProvider = { providers: [{ provider_id: 'p1', is_active: true }], loading: false, initialFetchAttempted: true };

    const { getByTestId } = render(<SsoView />);

    // Edit button
    const editBtn = getByTestId('provider-p1').querySelector('[data-testid="provider-edit"]') as HTMLElement;
    act(() => {
      fireEvent.click(editBtn);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/settings-and-config/authentication/sso/configure', {
      replace: true,
      state: {
        editMode: true,
        providerId: 'p1',
        returnPath: '/settings-and-config/authentication/sso/view',
      },
    });

    // Header actions: setup
    const setup = getByTestId('setup-btn');
    act(() => {
      fireEvent.click(setup);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/settings-and-config/authentication/sso/configure', {
      replace: true,
      state: { returnPath: '/settings-and-config/authentication/sso/view' },
    });

    // Header actions: close
    const close = getByTestId('close-btn');
    act(() => {
      fireEvent.click(close);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/settings-and-config/authentication', { replace: true });
  });

  it('renders NotificationAlert with Success title when validationNotification.variant is success', async () => {
    globalMockState.ssoProvider = { providers: [], loading: false, initialFetchAttempted: true };

    // Replace the hook mock for this test to return a success notification
    const hookMock = require('../../src/hooks/useValidationNotification');
    (hookMock.default as jest.Mock).mockImplementationOnce(() => ({
      validationNotification: { open: true, variant: 'success', message: 'All good' },
      showError: jest.fn(),
      close: jest.fn(),
    }));

    const { getByTestId } = render(<SsoView />);

    // NotificationAlert mock renders an element with data-title prop
    // Project test setup may provide either a manual mock (data-testid="notification-alert")
    // or a lazy test-lazy-component; support both patterns used across tests.
    const notif = (document.querySelector('[data-testid="notification-alert"]') as HTMLElement) || (document.querySelector('[data-testid="test-lazy-component"]') as HTMLElement) || null;
    expect(notif).toBeTruthy();
    // Check possible attribute shapes: manual mock uses title/message props; lazy mock exposes title/variant attributes
    const titleAttr = notif!.getAttribute('title') || notif!.getAttribute('data-title') || notif!.getAttribute('data-title');
    const variantAttr = notif!.getAttribute('variant') || notif!.getAttribute('data-variant') || notif!.getAttribute('data-variant');
    expect(titleAttr).toBe('Success');
    expect(variantAttr).toBe('success');
  });
});
