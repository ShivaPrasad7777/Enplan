import * as patterns from '../../src/utils/commonApiPatterns';

describe('commonApiPatterns', () => {
  describe('createStandardDtoFields', () => {
    it('converts numeric and missing timestamps to strings and preserves boolean', () => {
      const row = { id: 123, created_at: undefined, updated_at: null, is_active: false } as any;
      const dto = patterns.createStandardDtoFields(row);
      expect(dto.id).toBe('123');
      expect(dto.created_at).toBe('');
      expect(dto.updated_at).toBe('');
      expect(dto.is_active).toBe(false);
    });

    it('works with string fields and true boolean', () => {
      const row = { id: 'abc', created_at: '2020-01-01', updated_at: '2020-01-02', is_active: true } as any;
      const dto = patterns.createStandardDtoFields(row);
      expect(dto.id).toBe('abc');
      expect(dto.created_at).toBe('2020-01-01');
      expect(dto.updated_at).toBe('2020-01-02');
      expect(dto.is_active).toBe(true);
    });

    it('uses empty strings when fields are missing', () => {
      const row = {} as any;
      const dto = patterns.createStandardDtoFields(row);
      expect(dto.id).toBe('');
      expect(dto.created_at).toBe('');
      expect(dto.updated_at).toBe('');
      expect(dto.is_active).toBeUndefined();
    });
  });

  describe('extractStringField', () => {
    it('returns stringified values for numbers and objects', () => {
      expect(patterns.extractStringField({ a: 10 }, 'a')).toBe('10');
      expect(patterns.extractStringField({ b: { c: 1 } }, 'b')).toBe('[object Object]');
    });

    it('returns empty string for missing or undefined fields', () => {
      expect(patterns.extractStringField({}, 'missing')).toBe('');
      expect(patterns.extractStringField({ x: undefined }, 'x')).toBe('');
    });

    it('preserves empty string values', () => {
      expect(patterns.extractStringField({ s: '' }, 's')).toBe('');
    });
  });

  describe('extractBooleanField', () => {
    it('returns boolean when underlying value is boolean', () => {
      expect(patterns.extractBooleanField({ f: true }, 'f')).toBe(true);
      expect(patterns.extractBooleanField({ f: false }, 'f')).toBe(false);
    });

    it('parses truthy string/number representations', () => {
      expect(patterns.extractBooleanField({ v: 'true' }, 'v')).toBe(true);
      expect(patterns.extractBooleanField({ v: 'TRUE' }, 'v')).toBe(true);
      expect(patterns.extractBooleanField({ v: '1' }, 'v')).toBe(true);
      expect(patterns.extractBooleanField({ v: 1 }, 'v')).toBe(true);
      expect(patterns.extractBooleanField({ v: 't' }, 'v')).toBe(true);
    });

    it('returns false for falsy or unknown representations', () => {
      expect(patterns.extractBooleanField({ v: 'false' }, 'v')).toBe(false);
      expect(patterns.extractBooleanField({ v: '0' }, 'v')).toBe(false);
      expect(patterns.extractBooleanField({ v: 'nope' }, 'v')).toBe(false);
      expect(patterns.extractBooleanField({ v: undefined }, 'v')).toBe(false);
      expect(patterns.extractBooleanField({ v: null }, 'v')).toBe(false);
      expect(patterns.extractBooleanField({ v: {} }, 'v')).toBe(false);
    });
  });
});
