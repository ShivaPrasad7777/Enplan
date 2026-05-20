import {
  validateRequiredFields,
  validateArrayFields,
  validateEmail,
  validateMaxLength,
  validatePhoneNumber,
  validatePhoneNumberLength,
  validateAlphanumeric,
  validateFormats,
} from '../../src/utils/formValidationUtils';

describe('formValidationUtils', () => {
  describe('validateRequiredFields', () => {
    test('adds error for missing and blank values only', () => {
      const data = { a: '', b: null, c: 'value', d: 0, e: false };
      const required = [
        { field: 'a', message: 'A required' },
        { field: 'b', message: 'B required' },
        { field: 'c', message: 'C required' },
        { field: 'd', message: 'D required' },
        { field: 'e', message: 'E required' },
        { field: 'f', message: 'F required' },
      ];
      const errors: Record<string, string> = {};
      validateRequiredFields(data as any, required as any, errors);

      expect(errors.a).toBe('A required');
      expect(errors.b).toBe('B required');
      expect(errors.c).toBeUndefined();
      // numeric zero and boolean false are treated as missing by the util
      expect(errors.d).toBe('D required');
      expect(errors.e).toBe('E required');
      expect(errors.f).toBe('F required');
    });
  });

  describe('validateArrayFields', () => {
    test('adds error when array missing or empty', () => {
      const data = { arr1: [], arr2: undefined, arr3: [1] };
      const arrayFields = [
        { field: 'arr1', message: 'arr1 required' },
        { field: 'arr2', message: 'arr2 required' },
        { field: 'arr3', message: 'arr3 required' },
      ];
      const errors: Record<string, string> = {};
      validateArrayFields(data as any, arrayFields as any, errors);

      expect(errors.arr1).toBe('arr1 required');
      expect(errors.arr2).toBe('arr2 required');
      expect(errors.arr3).toBeUndefined();
    });
  });

  describe('simple validators', () => {
    test('validateEmail recognizes valid and invalid emails', () => {
      expect(validateEmail('user@example.com')).toBe(true);
      expect(validateEmail('bad-email')).toBe(false);
      expect(validateEmail('user@sub.domain.co')).toBe(true);
      expect(validateEmail('user@domain')).toBe(false);
    });

    test('validateMaxLength works at boundary', () => {
      expect(validateMaxLength('abc', 3)).toBe(true);
      expect(validateMaxLength('abcd', 3)).toBe(false);
    });

    test('validatePhoneNumber and length validations', () => {
      expect(validatePhoneNumber('12345678')).toBe(true);
      expect(validatePhoneNumber('123-456')).toBe(false);
      expect(validatePhoneNumberLength('1234567')).toBe(false);
      expect(validatePhoneNumberLength('12345678')).toBe(true);
      expect(validatePhoneNumberLength('123456789012345')).toBe(true);
      expect(validatePhoneNumberLength('1234567890123456')).toBe(false);
    });

    test('validateAlphanumeric allows only letters and numbers', () => {
      expect(validateAlphanumeric('abc123')).toBe(true);
      expect(validateAlphanumeric('abc 123')).toBe(false);
      expect(validateAlphanumeric('abc-123')).toBe(false);
    });
  });

  describe('validateFormats', () => {
    test('runs grouped validators and stops at first failure', () => {
      const data = { username: 'ab', code: 'X' };
      const validators = [
        {
          field: 'username',
          validator: (v: string) => v.length >= 3,
          message: 'username too short',
        },
        {
          field: 'username',
          validator: (v: string) => /^[a-z]+$/.test(v),
          message: 'username invalid chars',
        },
        {
          field: 'code',
          validator: (v: string) => v === 'OK',
          message: 'code wrong',
        },
      ];

      const errors: Record<string, string> = {};
      validateFormats(data as any, validators as any, errors);

      expect(errors.username).toBe('username too short');
      expect(errors.code).toBe('code wrong');
    });

    test('does not validate empty/undefined values', () => {
      const data = { maybe: '' };
      const validators = [
        {
          field: 'maybe',
          validator: () => false,
          message: 'should not set',
        },
      ];
      const errors: Record<string, string> = {};
      validateFormats(data as any, validators as any, errors);
      expect(errors.maybe).toBeUndefined();
    });
  });
});
