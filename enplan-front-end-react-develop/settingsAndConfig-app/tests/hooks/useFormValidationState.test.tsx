import React from 'react';
import { render, act } from '@testing-library/react';

// The hook under test
import useFormValidationState, { FormValidationState } from '../../src/hooks/useFormValidationState';

// We'll mock the dependent hooks to exercise different return shapes
const mockConfirm = {
  confirmOpen: false,
  confirmMessage: '',
  openConfirm: jest.fn(),
  handleConfirmYes: jest.fn(),
  handleConfirmNo: jest.fn(),
};

const mockValidationNotification = {
  notify: jest.fn(),
  clear: jest.fn(),
};

jest.mock('../../src/hooks/useConfirmDialog', () => ({
  __esModule: true,
  default: () => mockConfirm,
}));

jest.mock('../../src/hooks/useValidationNotification', () => ({
  __esModule: true,
  default: () => mockValidationNotification,
}));

describe('useFormValidationState hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  function setup(): { exposed: { current: FormValidationState | null } } {
    const exposed: { current: FormValidationState | null } = { current: null };
    function Test() {
      exposed.current = useFormValidationState();
      return null as any;
    }
    render(<Test />);
    return { exposed };
  }

  it('returns default initial state and exposes setters', () => {
    const { exposed } = setup();
    const s = exposed.current!;

    // initial primitive states
    expect(s.isFormModified).toBe(false);
    expect(s.isValidationSuccessful).toBe(false);
    expect(s.loading).toBe(false);
    expect(typeof s.setIsFormModified).toBe('function');
    expect(typeof s.setIsValidationSuccessful).toBe('function');
    expect(typeof s.setLoading).toBe('function');
    expect(typeof s.setValidationErrors).toBe('function');

    // confirm and notification hooks are passed through
    expect(s.confirmHooks).toBe(mockConfirm);
    expect(s.validationNotificationHooks).toBe(mockValidationNotification);
  });

  it('setters update state as expected using functional updates', () => {
    const { exposed } = setup();
    const s = exposed.current!;

    act(() => {
      // toggle booleans
      s.setIsFormModified(true);
      s.setIsValidationSuccessful(true);
      s.setLoading(true);
    });

    expect(exposed.current!.isFormModified).toBe(true);
    expect(exposed.current!.isValidationSuccessful).toBe(true);
    expect(exposed.current!.loading).toBe(true);

    act(() => {
      // set validation errors using functional updater
      s.setValidationErrors(prev => ({ ...prev, field1: 'err' }));
    });

    expect(exposed.current!.validationErrors.field1).toBe('err');

    act(() => {
      // clear validation errors by replacing with empty object
      s.setValidationErrors({});
    });

    expect(Object.keys(exposed.current!.validationErrors).length).toBe(0);
  });

  it('works correctly when mocked confirm/notification hooks mutate externally', () => {
    const { exposed } = setup();
    const s = exposed.current!;

    // simulate external mutation of the mocked hook object
    mockConfirm.confirmOpen = true;
    mockValidationNotification.notify('x');

    // The hook should reference the same objects (not copies)
    expect(s.confirmHooks.confirmOpen).toBe(true);
    expect(mockValidationNotification.notify).toHaveBeenCalledWith('x');
  });
});
