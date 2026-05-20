import React from 'react';
import { render, act, waitFor } from '@testing-library/react';
import useConfigForm from '../../src/hooks/useConfigForm';

// Mocks for react-router
const mockNavigate = jest.fn();
let currentLocation: any = { pathname: '/settings-and-config/foo', state: null };
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => currentLocation,
}));

// Mock useConfirmDialog to capture the callback passed to openConfirm
const mockOpenConfirmCapture: { type?: string; message?: string; cb?: (() => void) | null } = {};
const mockHandleConfirmYes = jest.fn(() => {
  if (mockOpenConfirmCapture.cb) {
    mockOpenConfirmCapture.cb();
    mockOpenConfirmCapture.cb = null;
  }
});
const mockHandleConfirmNo = jest.fn(() => {
  mockOpenConfirmCapture.cb = null;
});

jest.mock('../../src/hooks/useConfirmDialog', () => ({
  __esModule: true,
  default: () => ({
    confirmOpen: false,
    confirmMessage: '',
    openConfirm: (type: string, message: string, cb: () => void) => {
      mockOpenConfirmCapture.type = type;
      mockOpenConfirmCapture.message = message;
      mockOpenConfirmCapture.cb = cb;
    },
    handleConfirmYes: mockHandleConfirmYes,
    handleConfirmNo: mockHandleConfirmNo,
  }),
}));

describe('useConfigForm hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOpenConfirmCapture.type = undefined;
    mockOpenConfirmCapture.message = undefined;
    mockOpenConfirmCapture.cb = null;
    currentLocation = { pathname: '/settings-and-config/foo', state: null };
  });

  const setup = (args: any = {}) => {
    const exposedRef: { current: any } = { current: null };
    function Test() {
      exposedRef.current = useConfigForm(args);
      return null as any;
    }
    render(<Test />);
    return exposedRef;
  };

  it('getBasePath returns empty when no notification segment', async () => {
    const ref = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(ref.current).toBeDefined());
    expect(ref.current.getBasePath()).toBe('');
  });

  it('getBasePath returns base up to notification segment', async () => {
    currentLocation = { pathname: '/a/b/notification/x', state: null };
    const ref = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(ref.current).toBeDefined());
    expect(ref.current.getBasePath()).toBe('/a/b');
  });

  it('handleBack navigates to returnPath when provided', async () => {
    currentLocation = { pathname: '/x', state: { returnPath: '/custom/return' } };
    const ref = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(ref.current).toBeDefined());
    act(() => {
      ref.current.handleBack();
    });
    expect(mockNavigate).toHaveBeenCalledWith('/custom/return', { replace: true });
  });

  it('handleBack navigates -1 when history length > 1 and no returnPath', async () => {
    // override window.history length
    const originalHistory = window.history;
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    Object.defineProperty(window, 'history', { value: { length: 5 }, configurable: true });

    currentLocation = { pathname: '/x', state: null };
    const ref = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(ref.current).toBeDefined());
    act(() => {
      ref.current.handleBack();
    });
    expect(mockNavigate).toHaveBeenCalledWith(-1);

    // restore
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    Object.defineProperty(window, 'history', { value: originalHistory, configurable: true });
  });

  it('handleBack navigates to base/notification when no history and no returnPath', async () => {
    // history length 1
    const originalHistory = window.history;
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    Object.defineProperty(window, 'history', { value: { length: 1 }, configurable: true });

    currentLocation = { pathname: '/base/notification/child', state: null };
    const ref = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(ref.current).toBeDefined());
    act(() => {
      ref.current.handleBack();
    });
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification', { replace: true });

    // restore
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    Object.defineProperty(window, 'history', { value: originalHistory, configurable: true });
  });

  it('handleCancel calls handleBack when not modified and opens confirm when modified', async () => {
    // not modified -> navigate
    const refNotModified = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(refNotModified.current).toBeDefined());
    act(() => {
      refNotModified.current.cancelIfModified();
    });
    expect(mockNavigate).toHaveBeenCalled();

    mockNavigate.mockClear();

    // modified -> openConfirm called with cancel
    const refModified = setup({ isFormModified: true, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(refModified.current).toBeDefined());
    act(() => {
      refModified.current.cancelIfModified();
    });
    expect(mockOpenConfirmCapture.type).toBe('cancel');
    expect(typeof mockOpenConfirmCapture.cb).toBe('function');

    // call captured callback should navigate (via handleBack)
    act(() => {
      mockOpenConfirmCapture.cb && mockOpenConfirmCapture.cb();
    });
    expect(mockNavigate).toHaveBeenCalled();
  });

  it('resetIfModified branches: not modified with original, not modified without original, modified with original, modified without original', async () => {
    // Helper state holder for setFormData
    let stored: any = { a: 1 };
    const setFormData = jest.fn((updater: any) => { stored = updater(stored); });
    const resetToDefault = jest.fn(() => { stored = { default: true }; });
    const original = { a: 999 };

    // not modified + originalFormData -> setFormData called directly
    const ref1 = setup({ isFormModified: false, setFormData, originalFormData: original, resetToDefault });
    await waitFor(() => expect(ref1.current).toBeDefined());
    act(() => { ref1.current.resetIfModified(); });
    expect(setFormData).toHaveBeenCalled();
    expect(stored).toEqual(original);

    // not modified + no original -> resetToDefault
    stored = { a: 1 };
    const ref2 = setup({ isFormModified: false, setFormData, originalFormData: undefined, resetToDefault });
    await waitFor(() => expect(ref2.current).toBeDefined());
    act(() => { ref2.current.resetIfModified(); });
    expect(resetToDefault).toHaveBeenCalled();
    expect(stored).toEqual({ default: true });

    // modified + original -> openConfirm with reset and callback sets original
    stored = { a: 1 };
    const ref3 = setup({ isFormModified: true, setFormData, originalFormData: original, resetToDefault });
    await waitFor(() => expect(ref3.current).toBeDefined());
    act(() => { ref3.current.resetIfModified(); });
    expect(mockOpenConfirmCapture.type).toBe('reset');
    // execute captured callback
    act(() => { mockOpenConfirmCapture.cb && mockOpenConfirmCapture.cb(); });
    expect(stored).toEqual(original);

    // modified + no original -> openConfirm and callback calls resetToDefault
    stored = { a: 1 };
    mockOpenConfirmCapture.cb = null;
    const ref4 = setup({ isFormModified: true, setFormData, originalFormData: null, resetToDefault });
    await waitFor(() => expect(ref4.current).toBeDefined());
    act(() => { ref4.current.resetIfModified(); });
    expect(mockOpenConfirmCapture.type).toBe('reset');
    act(() => { mockOpenConfirmCapture.cb && mockOpenConfirmCapture.cb(); });
    expect(resetToDefault).toHaveBeenCalled();
  });

  it('explicit cancel and reset variants behave as expected', async () => {
    // cancelDirect should call handleBack -> navigate
    mockNavigate.mockClear();
    const refDirect = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(refDirect.current).toBeDefined());
    act(() => { refDirect.current.cancelDirect(); });
    expect(mockNavigate).toHaveBeenCalled();

    // cancelWithConfirm should open confirm and callback should navigate
    mockNavigate.mockClear();
    const refWithConfirm = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(refWithConfirm.current).toBeDefined());
    act(() => { refWithConfirm.current.cancelWithConfirm(); });
    expect(mockOpenConfirmCapture.type).toBe('cancel');
    act(() => { mockOpenConfirmCapture.cb && mockOpenConfirmCapture.cb(); });
    expect(mockNavigate).toHaveBeenCalled();

    // cancelAlwaysConfirm simply delegates to cancelWithConfirm
    mockOpenConfirmCapture.cb = null;
    const refAlways = setup({ isFormModified: false, setFormData: () => {}, resetToDefault: () => {} });
    await waitFor(() => expect(refAlways.current).toBeDefined());
    act(() => { refAlways.current.cancelAlwaysConfirm(); });
    expect(mockOpenConfirmCapture.type).toBe('cancel');

    // resetDirect with original should set form data
    let stored: any = { a: 1 };
    const setFormData = jest.fn((updater: any) => { stored = updater(stored); });
    const resetToDefault = jest.fn(() => { stored = { default: true }; });
    const original = { a: 999 };
    const refResetDirect = setup({ isFormModified: false, setFormData, originalFormData: original, resetToDefault });
    await waitFor(() => expect(refResetDirect.current).toBeDefined());
    act(() => { refResetDirect.current.resetDirect(); });
    expect(stored).toEqual(original);

    // resetWithConfirm should open confirm and callback should set or reset
    stored = { a: 1 };
    mockOpenConfirmCapture.cb = null;
    const refResetWith = setup({ isFormModified: false, setFormData, originalFormData: null, resetToDefault });
    await waitFor(() => expect(refResetWith.current).toBeDefined());
    act(() => { refResetWith.current.resetWithConfirm(); });
    expect(mockOpenConfirmCapture.type).toBe('reset');
    act(() => { mockOpenConfirmCapture.cb && mockOpenConfirmCapture.cb(); });
    expect(resetToDefault).toHaveBeenCalled();

    // resetAlwaysConfirm delegates to resetWithConfirm
    mockOpenConfirmCapture.cb = null;
    const refResetAlways = setup({ isFormModified: false, setFormData, originalFormData: original, resetToDefault });
    await waitFor(() => expect(refResetAlways.current).toBeDefined());
    act(() => { refResetAlways.current.resetAlwaysConfirm(); });
    expect(mockOpenConfirmCapture.type).toBe('reset');
  });
  it('handleInputChange updates form, resets validation success and toggles isFormModified correctly', async () => {
    const original = { x: 'orig' };
    let stored: any = { x: 'orig' };
    const setFormData = jest.fn((updater: any) => { stored = updater(stored); return stored; });
    const setIsValidationSuccessful = jest.fn();
    const setIsFormModified = jest.fn();

    const ref = setup({ isFormModified: false, setFormData, originalFormData: original, resetToDefault: () => {} });
    await waitFor(() => expect(ref.current).toBeDefined());

    act(() => {
      ref.current.handleInputChange(setIsValidationSuccessful, setIsFormModified, null, 'x', 'changed');
    });

    expect(setFormData).toHaveBeenCalled();
    expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
    // original exists and value changed -> setIsFormModified called with true
    expect(setIsFormModified).toHaveBeenCalledWith(true);

    // when originalFormData absent, it should call setIsFormModified(true) as well
    stored = {};
    const setFormData2 = jest.fn((u: any) => { stored = u(stored); });
    const setIsFormModified2 = jest.fn();
    const ref2 = setup({ isFormModified: false, setFormData: setFormData2, originalFormData: null, resetToDefault: () => {} });
    await waitFor(() => expect(ref2.current).toBeDefined());
    act(() => {
      ref2.current.handleInputChange(setIsValidationSuccessful, setIsFormModified2, { y: 'err' }, 'y', 'v');
    });
    expect(setIsFormModified2).toHaveBeenCalledWith(true);
    expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
  });

  it('fetchTwoFactorAuthConfigsFromApi maps records and parsed CSV data correctly', async () => {
    jest.resetModules();

    // Mock common utilities
    const mockParseCsvToDtos = jest.fn((csvData: any, headerMapping: any, transform: any) => [
      transform({ id: '2', authentication_method: 'email', retry_limit: '5', otp_expiry_time: '120' })
    ]);
    const mockCreateSqlQueryConfig = jest.fn(() => ({ mocked: true }));
    jest.doMock('commonApp/apiServiceUtils', () => ({
      parseCsvToDtos: mockParseCsvToDtos,
      createSqlQueryConfig: mockCreateSqlQueryConfig,
    }));

    // Mock executeQueryAndParse to invoke the mapping callbacks passed in
    const mockExecute = jest.fn((queryConfig: any, name: string, mapRecordsToModels: any, parseAndMapData: any) => {
      // Simulate records coming back from DB
      const fromRecords = mapRecordsToModels([{ id: '1', authentication_method: 'sms', retry_limit: '3', otp_expiry_time: '60' }]);
      // Simulate csv data parsing path
      const fromCsv = parseAndMapData(['ignored']);
      return Promise.resolve([...fromRecords, ...fromCsv]);
    });
    jest.doMock('../../src/services/fetchServiceHelper', () => ({ executeQueryAndParse: mockExecute }));

    const svc = await import('../../src/services/twoFactorAuthConfigFetchService');
    const res = await svc.fetchTwoFactorAuthConfigsFromApi();

    expect(mockCreateSqlQueryConfig).toHaveBeenCalled();
    expect(mockExecute).toHaveBeenCalled();
    // Should combine models from records and parsed CSV
    expect(res).toEqual([
      { id: '1', authentication_method: 'sms', retry_limit: '3', otp_expiry_time: '60' },
      { id: '2', authentication_method: 'email', retry_limit: '5', otp_expiry_time: '120' }
    ]);
  });

  it('parseAndMapData handles missing/null fields producing empty strings', async () => {
    jest.resetModules();

    // parseCsvToDtos returns a dto with null/undefined fields
    const mockParseCsvToDtos = jest.fn((csvData: any, headerMapping: any, transform: any) => [
      transform({ id: null, authentication_method: undefined, retry_limit: undefined, otp_expiry_time: null })
    ]);
    jest.doMock('commonApp/apiServiceUtils', () => ({
      parseCsvToDtos: mockParseCsvToDtos,
      createSqlQueryConfig: jest.fn(() => ({})),
    }));

    // executeQueryAndParse will call the provided parseAndMapData
    const mockExecute2 = jest.fn((queryConfig: any, name: string, mapRecordsToModels: any, parseAndMapData: any) => {
      const parsed = parseAndMapData(['ignored']);
      return Promise.resolve(parsed);
    });
    jest.doMock('../../src/services/fetchServiceHelper', () => ({ executeQueryAndParse: mockExecute2 }));

    const svc = await import('../../src/services/twoFactorAuthConfigFetchService');
    const res = await svc.fetchTwoFactorAuthConfigsFromApi();

    expect(mockParseCsvToDtos).toHaveBeenCalled();
    expect(res).toEqual([
      { id: '', authentication_method: '', retry_limit: '', otp_expiry_time: '' }
    ]);
  });
});
