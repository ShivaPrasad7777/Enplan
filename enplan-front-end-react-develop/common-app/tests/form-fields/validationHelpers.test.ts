import {
  validateRequired,
  validateMinLength,
  validateMaxLength,
  validatePattern,
  validateCustom,
} from '../../src/components/form-fields/validationHelpers';

describe('validationHelpers', () => {
  test('validateRequired', () => {
    expect(validateRequired('', 'r')?.error).toBe(true);
    expect(validateRequired('ok')).toBeNull();
  });

  test('min/max length', () => {
    expect(validateMinLength('a', 2)?.error).toBe(true);
    expect(validateMaxLength('abc', 2)?.error).toBe(true);
  });

  test('pattern and custom', () => {
    expect(validatePattern('123', /^\d{4}$/)?.error).toBe(true);
    expect(validateCustom('ok', (v: any) => v === 'ok')).toBeNull();
  });

  test('array handling and custom throw', () => {
    // arrays
    expect(validateRequired([], 'r')?.error).toBe(true);
    expect(validateMinLength([1], 2)?.error).toBe(true);
    expect(validateMaxLength([1,2,3], 2)?.error).toBe(true);

    // custom validator throwing
    const bad = () => { throw new Error('boom'); };
    const res = validateCustom('x', bad as any, 'fail');
    expect(res?.error).toBe(true);
    expect(res?.message).toBe('fail');
  });

  test('covers default messages and non-string branches', () => {
    const r1 = validateRequired(undefined, undefined);
    expect(r1?.error).toBe(true);
    expect(r1?.message).toBe('This field is required');

    const r2 = validateRequired(null as any);
    expect(r2?.error).toBe(true);

    const r3 = validateRequired('   ');
    expect(r3?.error).toBe(true);

    const m1 = validateMinLength(123 as any, 2);
    expect(m1?.error).toBe(true);
    expect(m1?.message).toBe('Minimum 2 characters required');

    const m2 = validateMaxLength('abcd', 3);
    expect(m2?.error).toBe(true);
    expect(m2?.message).toBe('Maximum 3 characters allowed');

    const p = validatePattern(123 as any, /^\d+$/);
    expect(p?.error).toBe(true);
    expect(p?.message).toBe('Invalid format');

    const c = validateCustom('x', () => false as any);
    expect(c?.error).toBe(true);
    expect(c?.message).toBe('Invalid value');
  });

  test('returns null when validations pass (no error branches)', () => {
    expect(validateMinLength('abc', 2)).toBeNull();
    expect(validateMaxLength('ab', 3)).toBeNull();
    expect(validatePattern('1234', /^\d{4}$/)).toBeNull();
    expect(validateCustom('ok', (v: any) => v === 'ok')).toBeNull();
  });
});
