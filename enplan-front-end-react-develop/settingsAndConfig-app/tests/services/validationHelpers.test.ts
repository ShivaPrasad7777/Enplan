import '@testing-library/jest-dom';
import { renderHook, act } from '@testing-library/react';

// Mock external hooks and helpers used by validationHelpers
const mockConfirm = {
  confirmOpen: false,
  confirmMessage: '',
  openConfirm: jest.fn(),
  handleConfirmYes: jest.fn(),
  handleConfirmNo: jest.fn(),
};

const mockValidationNotification = {
  validationNotification: { open: false, variant: 'info', message: '' },
  showSuccess: jest.fn(),
  showError: jest.fn(),
  close: jest.fn(),
};

jest.mock('../../src/hooks/useConfirmDialog', () => ({
  __esModule: true,
  default: () => mockConfirm,
  useConfirmDialog: () => mockConfirm,
}));

jest.mock('../../src/hooks/useValidationNotification', () => ({
  __esModule: true,
  default: () => mockValidationNotification,
  useValidationNotification: () => mockValidationNotification,
}));

jest.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/admin/settings-and-config/test-path' }),
}));

jest.mock('../../src/pages/settingsAndConfig/setupHelpers', () => ({
  __esModule: true,
  getBasePathFromPathname: (p: string) => `base:${p}`,
}));

// Import the module under test after mocks
import * as vh from '../../src/pages/settingsAndConfig/validationHelpers';

describe('validationHelpers utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('hasAllFields handles truthy, empty, null and undefined values', () => {
    expect(vh.hasAllFields(['a', 'b'])).toBe(true);
    expect(vh.hasAllFields(['a', ''])).toBe(false);
    expect(vh.hasAllFields([' ', '\n'])).toBe(false);
    expect(vh.hasAllFields([null, 'x'])).toBe(false);
    expect(vh.hasAllFields([undefined])).toBe(false);
    // Numeric-like strings are allowed
    expect(vh.hasAllFields(['0'])).toBe(true);
  });

  test('computeIsValidateEnabled covers edit and non-edit modes', () => {
    expect(vh.computeIsValidateEnabled(true, true, true)).toBe(true);
    expect(vh.computeIsValidateEnabled(true, true, false)).toBe(false);
    expect(vh.computeIsValidateEnabled(true, false, false)).toBe(true);
    expect(vh.computeIsValidateEnabled(false, false, false)).toBe(false);
  });

  test('computeIsSubmitEnabled respects validation success and edit flags', () => {
    expect(vh.computeIsSubmitEnabled(true, false, false, false)).toBe(false);
    expect(vh.computeIsSubmitEnabled(true, false, false, true)).toBe(true);
    // Edit mode requires form modified
    expect(vh.computeIsSubmitEnabled(true, true, true, true)).toBe(true);
    expect(vh.computeIsSubmitEnabled(true, true, false, true)).toBe(false);
  });

  test('createValidationResponseHandler handles success, failure and exception', async () => {
    const successFn = jest.fn();
    const errorFn = jest.fn();

    const handler = vh.createValidationResponseHandler(successFn, errorFn, 'OK', 'LP:');

    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    // success true
    await handler(Promise.resolve({ success: true, data: 1 }));
    expect(successFn).toHaveBeenCalledWith('OK');
    expect(logSpy).toHaveBeenCalled();

    // success false
    successFn.mockReset();
    await handler(Promise.resolve({ success: false }));
    expect(errorFn).toHaveBeenCalledWith('validation Failed');

    // rejected promise
    errorFn.mockReset();
    await handler(Promise.reject(new Error('boom')));
    expect(errorFn).toHaveBeenCalledWith('validation Failed');
    expect(errSpy).toHaveBeenCalled();

    logSpy.mockRestore();
    errSpy.mockRestore();
  });

  test('createDisabledSaveHandler returns callable no-op', () => {
    const fn = vh.createDisabledSaveHandler();
    expect(typeof fn).toBe('function');
    expect(fn()).toBeUndefined();
  });

  test('getMobileNotificationFields returns expected field shapes and onChange behavior', () => {
    const formData = { accountSid: 'A', authToken: 'T', phoneNumber: 'P' };
    const validationErrors: any = {};
    const handleInputChange = jest.fn();

    const fields = vh.getMobileNotificationFields(formData, validationErrors, handleInputChange);
    expect(Array.isArray(fields)).toBe(true);
    expect(fields).toHaveLength(3);

    // Check some properties and that onChange delegates correctly
    const acct = fields.find(f => f.key === 'accountSid');
    const auth = fields.find(f => f.key === 'authToken');
    const phone = fields.find(f => f.key === 'phoneNumber');

    expect(acct).toBeDefined();
    expect(acct!.label).toBe('Account SID');
    acct!.onChange('X');
    expect(handleInputChange).toHaveBeenCalledWith('accountSid', 'X');

    expect(auth).toBeDefined();
    expect(auth!.type).toBe('password');
    auth!.onChange('T2');
    expect(handleInputChange).toHaveBeenCalledWith('authToken', 'T2');

    expect(phone).toBeDefined();
    phone!.onChange('P2');
    expect(handleInputChange).toHaveBeenCalledWith('phoneNumber', 'P2');

    // When validation errors present, error flags and messages are forwarded
    const errors = { accountSid: 'err1', authToken: 'err2', phoneNumber: 'err3' };
    const f2 = vh.getMobileNotificationFields(formData, errors, handleInputChange);
    expect(f2[0].error).toBe(true);
    expect(f2[0].errorMessage).toBe('err1');
  });

  test('useFormState hook returns state and passthrough hooks', () => {
    const { result } = renderHook(() => vh.useFormState());

    // default primitive values
    expect(result.current.isFormModified).toBe(false);
    expect(result.current.isValidationSuccessful).toBe(false);
    expect(result.current.loading).toBe(false);

    // setter functions should exist and be callable
    act(() => {
      result.current.setIsFormModified(true);
      result.current.setIsValidationSuccessful(true);
      result.current.setLoading(true);
    });

    expect(result.current.isFormModified).toBe(true);
    expect(result.current.isValidationSuccessful).toBe(true);
    expect(result.current.loading).toBe(true);

    // confirm and validation notification hooks are passed through as the mocked objects
    expect(result.current.confirmOpen).toBe(mockConfirm.confirmOpen);
    expect(result.current.confirmMessage).toBe(mockConfirm.confirmMessage);
    expect(result.current.showError).toBe(mockValidationNotification.showError);

    // test getBasePath uses the mocked setupHelpers
    expect(result.current.getBasePath()).toBe('base:/admin/settings-and-config/test-path');
  });
});
