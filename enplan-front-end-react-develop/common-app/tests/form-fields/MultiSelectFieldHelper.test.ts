import {
  getSelectedValues,
  getMenuHeight,
  getFinalErrorFromError,
  getFinalErrorFromComputedError,
  getFinalErrorDisabled,
  getFinalErrorReadOnly,
  getFinalErrorMessageErrorTrue,
  getFinalErrorMessageErrorFalse,
  getFinalErrorMessageComputedErrorTrue,
  getFinalErrorMessageComputedErrorFalse,
  getFinalErrorMessageDisabled,
  getFinalErrorMessageReadOnly,
} from '../../src/components/form-fields/MultiSelectFieldHelper';

describe('MultiSelectFieldHelper', () => {
  test('getSelectedValues filters special tokens', () => {
    const input = ['a', '__select_all__', '', '  ', '[]', 'b'];
    expect(getSelectedValues(input)).toEqual(['a', 'b']);
  });

  test('getMenuHeight returns reasonable number', () => {
    const h = getMenuHeight(3, 1000);
    expect(typeof h).toBe('number');
    expect(h).toBeGreaterThan(0);
  });

  test('getMenuHeight handles zero optionCount and respects maxDropdownHeight cap', () => {
    const hZero = getMenuHeight(0, 500);
    expect(typeof hZero).toBe('number');
    // When optionCount is 0 there is still a minimal row, ensure > 0
    expect(hZero).toBeGreaterThan(0);

    // Force calculated height greater than cap
    const hCapped = getMenuHeight(100, 100);
    expect(hCapped).toBeLessThanOrEqual(100);
  });

  test('getSelectedValues handles non-array inputs safely', () => {
    expect(getSelectedValues(null as any)).toEqual([]);
    expect(getSelectedValues(undefined as any)).toEqual([]);
    expect(getSelectedValues('not-an-array' as any)).toEqual([]);
  });

  test('error/computedError helpers behave as expected', () => {
    expect(getFinalErrorFromError(true)).toBe(true);
    expect(getFinalErrorFromError(false)).toBe(false);
    expect(getFinalErrorFromComputedError(true)).toBe(true);
    expect(getFinalErrorFromComputedError(false)).toBe(false);

    expect(getFinalErrorDisabled()).toBe(false);
    expect(getFinalErrorReadOnly()).toBe(false);

    expect(getFinalErrorMessageErrorTrue('msg')).toBe('msg');
    expect(getFinalErrorMessageErrorFalse()).toBeUndefined();
    expect(getFinalErrorMessageComputedErrorTrue('cmsg')).toBe('cmsg');
    expect(getFinalErrorMessageComputedErrorFalse()).toBeUndefined();

    expect(getFinalErrorMessageDisabled()).toBeUndefined();
    expect(getFinalErrorMessageReadOnly()).toBeUndefined();
  });
});
