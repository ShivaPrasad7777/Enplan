import runValidation from '../../src/components/form-fields/validation';

describe('validation.runValidation', () => {
  it('returns no error for empty rules', () => {
    expect(runValidation('', [])).toEqual({ error: false });
    expect(runValidation('', undefined)).toEqual({ error: false });
  });

  it('validates required rule', () => {
    const res = runValidation('', [{ type: 'required', message: 'req' }]);
    expect(res.error).toBe(true);
    expect(res.message).toBe('req');
  });

  it('validates minLength and maxLength', () => {
    const res1 = runValidation('abc', [{ type: 'minLength', value: 5 }]);
    expect(res1.error).toBe(true);
    const res2 = runValidation('abcdef', [{ type: 'maxLength', value: 3 }]);
    expect(res2.error).toBe(true);
  });

  it('validates pattern and custom', () => {
    const res1 = runValidation('123', [{ type: 'pattern', value: /^\d{4}$/ }]);
    expect(res1.error).toBe(true);
    const res2 = runValidation('ok', [{ type: 'custom', validate: (v: any) => v === 'ok' }]);
    expect(res2.error).toBe(false);
  });

  it('ignores unknown rule types and returns no error', () => {
    const res = runValidation('x', [{ type: 'unknown' as any }]);
    expect(res).toEqual({ error: false });
  });
});
import runValidation from '../../src/components/form-fields/validation';

describe('validation.runValidation', () => {
  it('returns no error for empty rules', () => {
    expect(runValidation('', [])).toEqual({ error: false });
    expect(runValidation('', undefined)).toEqual({ error: false });
  });

  it('validates required rule', () => {
    const res = runValidation('', [{ type: 'required', message: 'req' }]);
    expect(res.error).toBe(true);
    expect(res.message).toBe('req');
  });

  it('validates minLength and maxLength', () => {
    const res1 = runValidation('abc', [{ type: 'minLength', value: 5 }]);
    expect(res1.error).toBe(true);
    const res2 = runValidation('abcdef', [{ type: 'maxLength', value: 3 }]);
    expect(res2.error).toBe(true);
  });

  it('validates pattern and custom', () => {
    const res1 = runValidation('123', [{ type: 'pattern', value: /^\d{4}$/ }]);
    expect(res1.error).toBe(true);
    const res2 = runValidation('ok', [{ type: 'custom', validate: (v: any) => v === 'ok' }]);
    expect(res2.error).toBe(false);
  });
});
