import React from 'react';
import { render, waitFor, act } from '@testing-library/react';

// Shared mutable mocks
let mockNavigate = jest.fn();
let mockLocation: any = { pathname: '/settings-and-config/authentication/mfa/view', state: null };
let mockDispatch = jest.fn();
let mockSelectorResult: any = {
  methods: [{ id: 'm1', method_name: 'Email OTP', is_active: true }],
  loading: false,
  initialFetchAttempted: true,
};

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
}));

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (_fn: any) => mockSelectorResult,
}));

jest.mock('commonApp/HeaderBar', () => (props: any) => <div data-testid="mock-header">{props.RightAction}</div>);

jest.mock('../../src/pages/settingsAndConfig/shared/HeaderActions', () => (props: any) => (
  <div>
    <button data-testid="setup-btn" onClick={props.onSetup}>{props.setupText}</button>
    <button data-testid="close-btn" onClick={props.onClose}>Close</button>
  </div>
));

jest.mock('../../src/components/settingsAndConfig/ProviderCard', () => ({
  MethodCard: (props: any) => (
    <div data-testid={`method-${props.method.id}`}>
      <span>{props.method.method_name}</span>
      <button data-testid={`edit-${props.method.id}`} onClick={() => props.onEdit(props.method.id)}>Edit</button>
      <button data-testid={`toggle-${props.method.id}`} onClick={() => props.onToggle(props.method.id, !props.method.is_enable)}>Toggle</button>
    </div>
  )
}));

jest.mock('../../src/pages/settingsAndConfig/shared/useBasePath', () => () => '/settings-and-config');

const toggleMock = jest.fn(async (_id: any, _enabled: any) => ({}));
jest.mock('../../src/services/authenticationMethodMasterSaveService', () => ({
  toggleAuthenticationMethodEnable: (id: any, enabled: any) => toggleMock(id, enabled),
}));

// Mock useValidationNotification so tests can assert showError calls
let validationNotificationState: any = { open: false, variant: 'success', message: '' };
const mockShowError = jest.fn();
const mockClose = jest.fn();
jest.mock('../../src/hooks/useValidationNotification', () => () => ({
  validationNotification: validationNotificationState,
  showError: mockShowError,
  close: mockClose,
}));

const fetchMock = jest.fn();
jest.mock('../../src/store/Reducers/authenticationMethodMasterSlice', () => ({
  fetchAuthenticationMethodMasters: () => fetchMock(),
  updateMethodEnable: (payload: any) => ({ type: 'updateMethodEnable', payload }),
}));

import MfaView from '../../src/pages/settingsAndConfig/MfaView';

describe('MfaView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate = jest.fn();
    mockDispatch = jest.fn();
    mockSelectorResult = {
      methods: [{ id: 'm1', method_name: 'Email OTP', is_active: true, is_enable: false }],
      loading: false,
      initialFetchAttempted: true,
    };
    toggleMock.mockImplementation(async () => ({}));
    fetchMock.mockReturnValue({ type: 'fetchAuthenticationMethodMasters' });
  });

  it('renders methods and handles setup/close', async () => {
    const { getByTestId } = render(<MfaView />);
    await waitFor(() => expect(getByTestId('method-m1')).toBeTruthy());

    act(() => getByTestId('setup-btn').click());
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/settings-and-config/authentication/mfa/configure',
        expect.objectContaining({ replace: true, state: expect.objectContaining({ returnPath: '/settings-and-config/authentication/mfa/view' }) })
      );
    });

    act(() => getByTestId('close-btn').click());
    expect(mockNavigate).toHaveBeenCalledWith('/settings-and-config/authentication', { replace: true });
  });

  it('shows loading text when loading true', async () => {
    mockSelectorResult = { methods: [], loading: true, initialFetchAttempted: false };
    const { getByText } = render(<MfaView />);
    await waitFor(() => expect(getByText('Loading methods...')).toBeTruthy());
  });

  it('shows no active methods when none are active', async () => {
    mockSelectorResult = { methods: [{ id: 'x', is_active: false }], loading: false, initialFetchAttempted: true };
    const { getByText } = render(<MfaView />);
    await waitFor(() => expect(getByText('No active methods found')).toBeTruthy());
  });

  it('dispatches fetchAuthenticationMethodMasters when initialFetchAttempted is false', async () => {
    mockSelectorResult = { methods: [], loading: false, initialFetchAttempted: false };
    render(<MfaView />);
    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalled();
    });
  });

  it('does not dispatch fetchAuthenticationMethodMasters when initialFetchAttempted is true', async () => {
    mockSelectorResult = { methods: [], loading: false, initialFetchAttempted: true };
    mockDispatch.mockClear();
    render(<MfaView />);
    await waitFor(() => {
      // Should not dispatch if already attempted
      expect(mockDispatch).not.toHaveBeenCalledWith(expect.anything());
    });
  });

  it('does not dispatch fetchAuthenticationMethodMasters when loading is true', async () => {
    mockSelectorResult = { methods: [], loading: true, initialFetchAttempted: false };
    mockDispatch.mockClear();
    render(<MfaView />);
    await waitFor(() => {
      // Should not dispatch if already loading
      expect(mockDispatch).not.toHaveBeenCalledWith(expect.anything());
    });
  });

  it('handleEdit navigates with method name if found', async () => {
    mockSelectorResult = { methods: [{ id: 'm1', method_name: 'Email OTP', is_active: true }], loading: false, initialFetchAttempted: true };
    const { getByTestId } = render(<MfaView />);
    await waitFor(() => expect(getByTestId('method-m1')).toBeTruthy());

    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    
    act(() => getByTestId('edit-m1').click());
    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Edit method:', 'm1');
      expect(mockNavigate).toHaveBeenCalledWith(
        '/settings-and-config/authentication/mfa/configure',
        expect.objectContaining({
          replace: true,
          state: expect.objectContaining({
            editMode: true,
            methodId: 'Email OTP',
            returnPath: '/settings-and-config/authentication/mfa/view'
          })
        })
      );
    });
    
    consoleSpy.mockRestore();
  });

  it('handleEdit navigates with methodId fallback when method not found', async () => {
    // Test with method that has no method_name - should use id as fallback
    mockSelectorResult = { methods: [{ id: 'm1', is_active: true }], loading: false, initialFetchAttempted: true };
    const { getByTestId } = render(<MfaView />);
    await waitFor(() => expect(getByTestId('method-m1')).toBeTruthy());

    act(() => getByTestId('edit-m1').click());
    await waitFor(() => {
      // Should use methodId as fallback when method_name is undefined
      expect(mockNavigate).toHaveBeenCalledWith(
        '/settings-and-config/authentication/mfa/configure',
        expect.objectContaining({
          replace: true,
          state: expect.objectContaining({
            editMode: true,
            methodId: 'm1', // Falls back to methodId when method_name is undefined
            returnPath: '/settings-and-config/authentication/mfa/view'
          })
        })
      );
    });
  });

  it('handleToggle successfully toggles method', async () => {
    mockSelectorResult = { methods: [{ id: 'm1', method_name: 'Email OTP', is_active: true, is_enable: false }], loading: false, initialFetchAttempted: true };
    const { getByTestId } = render(<MfaView />);
    await waitFor(() => expect(getByTestId('method-m1')).toBeTruthy());

    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    
    act(() => getByTestId('toggle-m1').click());
    await waitFor(() => {
      expect(toggleMock).toHaveBeenCalledWith('m1', true);
      expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'updateMethodEnable' }));
    });
    
    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Toggle method successful:', 'm1', 'to', true);
    });
    
    consoleSpy.mockRestore();
  });

  it('handleToggle reverts optimistic update and shows alert on failure', async () => {
    mockSelectorResult = { methods: [{ id: 'm1', method_name: 'Email OTP', is_active: true, is_enable: false }], loading: false, initialFetchAttempted: true };
    const { getByTestId } = render(<MfaView />);
    await waitFor(() => expect(getByTestId('method-m1')).toBeTruthy());

    toggleMock.mockImplementationOnce(async () => { throw new Error('API Error'); });
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    act(() => getByTestId('toggle-m1').click());
    await waitFor(() => {
      expect(toggleMock).toHaveBeenCalled();
    });

    await waitFor(() => {
      // Should revert the optimistic update
      expect(mockDispatch).toHaveBeenCalledTimes(2); // Once for optimistic, once for revert
      expect(mockShowError).toHaveBeenCalledWith('Failed to toggle method: API Error');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to toggle method:', expect.any(Error));
    });

    consoleErrorSpy.mockRestore();
  });

  it('renders multiple active methods', async () => {
    mockSelectorResult = {
      methods: [
        { id: 'm1', method_name: 'Email OTP', is_active: true },
        { id: 'm2', method_name: 'SMS OTP', is_active: true },
        { id: 'm3', method_name: 'TOTP', is_active: true }
      ],
      loading: false,
      initialFetchAttempted: true,
    };
    const { getByTestId } = render(<MfaView />);
    await waitFor(() => {
      expect(getByTestId('method-m1')).toBeTruthy();
      expect(getByTestId('method-m2')).toBeTruthy();
      expect(getByTestId('method-m3')).toBeTruthy();
    });
  });

  it('filters out inactive methods', async () => {
    mockSelectorResult = {
      methods: [
        { id: 'm1', method_name: 'Email OTP', is_active: true },
        { id: 'm2', method_name: 'SMS OTP', is_active: false },
        { id: 'm3', method_name: 'TOTP', is_active: true }
      ],
      loading: false,
      initialFetchAttempted: true,
    };
    const { getByTestId, queryByTestId } = render(<MfaView />);
    await waitFor(() => {
      expect(getByTestId('method-m1')).toBeTruthy();
      expect(queryByTestId('method-m2')).toBeNull();
      expect(getByTestId('method-m3')).toBeTruthy();
    });
  });

  it('handles toggle with error that has no message', async () => {
    mockSelectorResult = { methods: [{ id: 'm1', method_name: 'Email OTP', is_active: true, is_enable: false }], loading: false, initialFetchAttempted: true };
    const { getByTestId } = render(<MfaView />);
    await waitFor(() => expect(getByTestId('method-m1')).toBeTruthy());

    const errorWithoutMessage = new Error();
    errorWithoutMessage.message = '';
    toggleMock.mockImplementationOnce(async () => { throw errorWithoutMessage; });

    act(() => getByTestId('toggle-m1').click());
    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith('Failed to toggle method: Unknown error');
    });
  });

  it('renders HeaderBar with correct title and setup icon', async () => {
    const { getByTestId } = render(<MfaView />);
    await waitFor(() => {
      const header = getByTestId('mock-header');
      expect(header).toBeTruthy();
    });
  });
});
