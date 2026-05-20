import { coerceBoolean } from '../../src/utils/valueParsers';

describe('valueParsers - coerceBoolean', () => {
  it('returns null for null/undefined', () => {
    expect(coerceBoolean(undefined)).toBeNull();
    expect(coerceBoolean(null)).toBeNull();
  });

  it('returns same boolean when boolean provided', () => {
    expect(coerceBoolean(true)).toBe(true);
    expect(coerceBoolean(false)).toBe(false);
  });

  it('parses true values from strings and numbers', () => {
    const trueCases: any[] = ['true', 'True', 'TRUE', '1', 1, 't', 'T', [1], [true], 1n];
    trueCases.forEach((v) => expect(coerceBoolean(v)).toBe(true));
  });

  it('parses false values from strings and numbers', () => {
    const falseCases: any[] = ['false', 'False', 'FALSE', '0', 0, 'f', 'F', [0], 0n];
    falseCases.forEach((v) => expect(coerceBoolean(v)).toBe(false));
  });

  it('returns null for unrecognised values or whitespace variations', () => {
    // Leading/trailing whitespace prevents exact match because function does not trim
    expect(coerceBoolean(' true ')).toBeNull();
    expect(coerceBoolean('yes')).toBeNull();
    expect(coerceBoolean('no')).toBeNull();
    expect(coerceBoolean({})).toBeNull();
    expect(coerceBoolean(NaN)).toBeNull();
    expect(coerceBoolean(Symbol('s'))).toBeNull();
  });
});
