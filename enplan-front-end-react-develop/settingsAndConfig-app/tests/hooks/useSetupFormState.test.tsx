import React from 'react';
import { render, act } from '@testing-library/react';

// Hook under test
import useSetupFormState from '../../src/hooks/useSetupFormState';

// We'll mock the dependent hooks and helpers to drive different branches
const mockConfirmHooks = {
  confirmOpen: false,
  confirmMessage: '',
  confirmType: '',
  openConfirm: jest.fn(),
  handleConfirmYes: jest.fn(),
  handleConfirmNo: jest.fn(),
};

const mockValidationNotificationHooks = {
  validationNotification: { info: 'x' },
  showSuccess: jest.fn(),
  showError: jest.fn(),
  close: jest.fn(),
};

const mockFormValidationState = {
  validationErrors: {},
  setValidationErrors: jest.fn(),
  isFormModified: false,
  setIsFormModified: jest.fn(),
  isValidationSuccessful: false,
  setIsValidationSuccessful: jest.fn(),
  loading: false,
  setLoading: jest.fn(),
  confirmHooks: mockConfirmHooks,
  validationNotificationHooks: mockValidationNotificationHooks,
};

jest.mock('../../src/hooks/useFormValidationState', () => ({
  __esModule: true,
  default: () => mockFormValidationState,
}));

// mock react-router's useLocation so we can simulate various pathnames
const mockUseLocation = jest.fn();
jest.mock('react-router-dom', () => ({
  __esModule: true,
  useLocation: () => mockUseLocation(),
}));

// We'll spy on getBasePathFromPathname to assert it's called with correct values
jest.mock('../../src/pages/settingsAndConfig/setupHelpers', () => ({
  __esModule: true,
  getBasePathFromPathname: jest.fn(),
}));

import * as setupHelpers from '../../src/pages/settingsAndConfig/setupHelpers';

describe('useSetupFormState hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // default pathname
    mockUseLocation.mockReturnValue({ pathname: '/admin/settings-and-config/foo' });
    (setupHelpers.getBasePathFromPathname as jest.Mock).mockReturnValue('/admin/settings-and-config');
  });

  function setup() {
    const exposed: { current: ReturnType<typeof useSetupFormState> | null } = { current: null };
    function Test() {
      exposed.current = useSetupFormState();
      return null as any;
    }
    render(<Test />);
    return exposed;
  }

  it('exposes values and functions from the underlying form validation hook', () => {
    const exposed = setup();
    const s = exposed.current!;

    // primitives
    expect(s.isFormModified).toBe(false);
    expect(s.isValidationSuccessful).toBe(false);
    expect(s.loading).toBe(false);

    // functions are passed through and callable
    expect(s.setIsFormModified).toBe(mockFormValidationState.setIsFormModified);
    expect(s.setIsValidationSuccessful).toBe(mockFormValidationState.setIsValidationSuccessful);
    expect(s.setLoading).toBe(mockFormValidationState.setLoading);
    expect(s.setValidationErrors).toBe(mockFormValidationState.setValidationErrors);

    // confirm and notification objects must be the same references we provided
    expect(s.confirmOpen).toBe(mockConfirmHooks.confirmOpen);
    expect(s.confirmMessage).toBe(mockConfirmHooks.confirmMessage);
    expect(s.confirmType).toBe(mockConfirmHooks.confirmType);
    expect(s.openConfirm).toBe(mockConfirmHooks.openConfirm);
    expect(s.handleConfirmYes).toBe(mockConfirmHooks.handleConfirmYes);
    expect(s.handleConfirmNo).toBe(mockConfirmHooks.handleConfirmNo);

    expect(s.validationNotification).toBe(mockValidationNotificationHooks.validationNotification);
    expect(s.showSuccess).toBe(mockValidationNotificationHooks.showSuccess);
    expect(s.showError).toBe(mockValidationNotificationHooks.showError);
    expect(s.close).toBe(mockValidationNotificationHooks.close);
  });

  it('getBasePath calls getBasePathFromPathname with the current pathname and returns its value', () => {
    const exposed = setup();
    const s = exposed.current!;

    // getBasePath should return whatever the helper returns
    (setupHelpers.getBasePathFromPathname as jest.Mock).mockReturnValue('/admin/settings-and-config');
    const base = s.getBasePath();
    expect(base).toBe('/admin/settings-and-config');
    expect(setupHelpers.getBasePathFromPathname).toHaveBeenCalledWith('/admin/settings-and-config/foo');
  });

  it('handles non-admin settings-and-config pathnames', () => {
    mockUseLocation.mockReturnValue({ pathname: '/settings-and-config/foo' });
    (setupHelpers.getBasePathFromPathname as jest.Mock).mockReturnValue('/settings-and-config');

    const exposed = setup();
    const s = exposed.current!;
    expect(s.getBasePath()).toBe('/settings-and-config');
    expect(setupHelpers.getBasePathFromPathname).toHaveBeenCalledWith('/settings-and-config/foo');
  });

  it('handles undefined/empty location gracefully (uses empty string)', () => {
    // simulate useLocation returning undefined
    mockUseLocation.mockReturnValue(undefined);
    (setupHelpers.getBasePathFromPathname as jest.Mock).mockReturnValue('');

    const exposed = setup();
    const s = exposed.current!;
    expect(s.getBasePath()).toBe('');
    expect(setupHelpers.getBasePathFromPathname).toHaveBeenCalledWith('');
  });

  it('does not reflect later external mutation of destructured primitive values', () => {
    const exposed = setup();
    const s = exposed.current!;

    // mutate the mocked objects after the hook has been created
    mockConfirmHooks.confirmOpen = true;
    mockValidationNotificationHooks.validationNotification = { info: 'changed' };

    // confirmOpen and validationNotification were destructured when the hook executed,
    // so later mutations to the source object do not change the returned primitives/values
    expect(s.confirmOpen).toBe(false);
    expect(s.validationNotification).toEqual({ info: 'x' });
  });

  it('ensures the action functions are the same references and callable', () => {
    const exposed = setup();
    const s = exposed.current!;

    act(() => {
      s.openConfirm('warn', 'msg', () => {});
      s.handleConfirmYes();
      s.handleConfirmNo();
      s.showSuccess('ok');
      s.showError('err');
      s.close();
    });

    expect(mockConfirmHooks.openConfirm).toHaveBeenCalledWith('warn', 'msg', expect.any(Function));
    expect(mockConfirmHooks.handleConfirmYes).toHaveBeenCalled();
    expect(mockConfirmHooks.handleConfirmNo).toHaveBeenCalled();
    expect(mockValidationNotificationHooks.showSuccess).toHaveBeenCalledWith('ok');
    expect(mockValidationNotificationHooks.showError).toHaveBeenCalledWith('err');
    expect(mockValidationNotificationHooks.close).toHaveBeenCalled();
  });
});
