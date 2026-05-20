import { createInputChangeHandler, createPasswordChangeHandler, clearValidationError, isFormModified } from '../../src/utils/formInputHandlers';

type AnyObj = Record<string, any>;

describe('formInputHandlers utilities', () => {
  test('createInputChangeHandler updates form, modified flag, validation and clears field error when original provided', () => {
    const setFormDataCalls: AnyObj[] = [];
    const setFormData = jest.fn((updater: any) => {
      // mimic React state updater by applying to a sample prev state
      const prev = { a: '1', b: '2' };
      const newState = typeof updater === 'function' ? updater(prev) : updater;
      setFormDataCalls.push(newState);
    });

    const setIsFormModified = jest.fn();
    const setIsValidationSuccessful = jest.fn();
    const setValidationErrorsCalls: AnyObj[] = [];
    const setValidationErrors = jest.fn((updater: any) => {
      const prev = { b: 'err-b' };
      const newState = typeof updater === 'function' ? updater(prev) : updater;
      setValidationErrorsCalls.push(newState);
    });

    const original = { a: '1', b: '2' };

    const handler = createInputChangeHandler(setFormData as any, setIsFormModified as any, setIsValidationSuccessful as any, setValidationErrors as any, original);

    handler('a', 'changed');

    // form updated
    expect(setFormData).toHaveBeenCalled();
    expect(setFormDataCalls[0]).toEqual({ a: 'changed', b: '2' });

    // modified flag should be set to true since changed
    expect(setIsFormModified).toHaveBeenCalledWith(true);

    // validation success reset
    expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);

    // validation error for 'a' cleared (was not present, returns prev)
    expect(setValidationErrors).toHaveBeenCalled();
    // since prev had only 'b', clearing 'a' returns same object
    expect(setValidationErrorsCalls[0]).toEqual({ b: 'err-b' });
  });

  test('createInputChangeHandler sets modified true when no original provided', () => {
    const setFormDataCalls: AnyObj[] = [];
    const setFormData = jest.fn((updater: any) => {
      const prev = {};
      const newState = typeof updater === 'function' ? updater(prev) : updater;
      setFormDataCalls.push(newState);
    });
    const setIsFormModified = jest.fn();
    const setIsValidationSuccessful = jest.fn();
    const setValidationErrors = jest.fn((updater: any) => {});

    const handler = createInputChangeHandler(setFormData as any, setIsFormModified as any, setIsValidationSuccessful as any, setValidationErrors as any, null);

    handler('x' as any, 'v');

    expect(setIsFormModified).toHaveBeenCalledWith(true);
    expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
    expect(setFormDataCalls[0]).toEqual({ x: 'v' });
  });

  test('createInputChangeHandler clears existing validation error for field', () => {
    const setFormData = jest.fn((updater: any) => {});
    const setIsFormModified = jest.fn();
    const setIsValidationSuccessful = jest.fn();
    const setValidationErrorsCalls: AnyObj[] = [];
    const setValidationErrors = jest.fn((updater: any) => {
      const prev = { x: 'err-x', y: 'err-y' };
      const newState = typeof updater === 'function' ? updater(prev) : updater;
      setValidationErrorsCalls.push(newState);
    });

    const handler = createInputChangeHandler(setFormData as any, setIsFormModified as any, setIsValidationSuccessful as any, setValidationErrors as any, { x: 'old' } as any);

    handler('x' as any, 'new');

    expect(setValidationErrorsCalls[0]).toEqual({ y: 'err-y' });
  });

  test('createPasswordChangeHandler handles event with null/undefined value and clears password error', () => {
    const setFormDataCalls: AnyObj[] = [];
    const setFormData = jest.fn((updater: any) => {
      const prev = { password: 'old' };
      const newState = typeof updater === 'function' ? updater(prev) : updater;
      setFormDataCalls.push(newState);
    });
    const setPasswordChanged = jest.fn();
    const setIsValidationSuccessful = jest.fn();
    const setValidationErrorsCalls: AnyObj[] = [];
    const setValidationErrors = jest.fn((updater: any) => {
      const prev = { password: 'err-p' };
      const newState = typeof updater === 'function' ? updater(prev) : updater;
      setValidationErrorsCalls.push(newState);
    });

    const handler = createPasswordChangeHandler(setFormData as any, setPasswordChanged as any, setIsValidationSuccessful as any, setValidationErrors as any);

    // simulate event with undefined target.value
    handler({ target: { value: undefined } } as any);

    expect(setPasswordChanged).toHaveBeenCalledWith(true);
    expect(setFormDataCalls[0]).toEqual({ password: '' });
    expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
    expect(setValidationErrorsCalls[0]).toEqual({});
  });

  test('clearValidationError removes existing field error and leaves others', () => {
    const setValidationErrorsCalls: AnyObj[] = [];
    const setValidationErrors = jest.fn((updater: any) => {
      const prev = { a: '1', b: '2' };
      const newState = typeof updater === 'function' ? updater(prev) : updater;
      setValidationErrorsCalls.push(newState);
    });

    clearValidationError('a', setValidationErrors as any);

    expect(setValidationErrorsCalls[0]).toEqual({ b: '2' });
  });

  test('clearValidationError does nothing when field not present', () => {
    const setValidationErrorsCalls: AnyObj[] = [];
    const setValidationErrors = jest.fn((updater: any) => {
      const prev = { b: '2' };
      const newState = typeof updater === 'function' ? updater(prev) : updater;
      setValidationErrorsCalls.push(newState);
    });

    clearValidationError('x', setValidationErrors as any);

    expect(setValidationErrorsCalls[0]).toEqual({ b: '2' });
  });

  test('isFormModified returns true when original is null', () => {
    const res = isFormModified({ a: 1 } as any, null as any);
    expect(res).toBe(true);
  });

  test('isFormModified compares JSON and detects equal/unequal', () => {
    const a = { a: 1 };
    const b = { a: 1 };
    const c = { a: 2 };

    expect(isFormModified(a as any, b as any)).toBe(false);
    expect(isFormModified(a as any, c as any)).toBe(true);
  });
});
