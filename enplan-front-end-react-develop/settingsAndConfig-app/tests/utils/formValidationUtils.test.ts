import {
  validateEmail,
  validatePhoneNumber,
  validatePhoneNumberLength,
  validateRetryLimit,
} from '../../src/utils/formValidationUtils';

describe('formValidationUtils', () => {
  describe('validateEmail', () => {
    it('should return true for valid email addresses', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'user+tag@example.org',
        'user123@test-domain.com',
        'user@sub.domain.com',
        'a@b.co',
        'user_name@example.com',
        'user.name+tag@example.com',
      ];

      validEmails.forEach((email) => {
        expect(validateEmail(email)).toBe(true);
      });
    });

    it('should return false for invalid email addresses', () => {
      const invalidEmails = [
        '',
        'invalid-email',
        '@example.com',
        'user@',
        'user@.com',
        'user@domain.',
        'user name@example.com',
        'user@example.com.',
        'user@@example.com',
        'user@example@com',
        ' ',
        'test@',
        '@test.com',
        'test@test',
      ];

      invalidEmails.forEach((email) => {
        expect(validateEmail(email)).toBe(false);
      });
    });
  });

  describe('validatePhoneNumber', () => {
    it('should return true for phone numbers starting with + and containing only digits after', () => {
      const validPhones = [
        '+12345678',
        '+1234567890',
        '+123456789012345',
        '+1',
        '+0',
      ];

      validPhones.forEach((phone) => {
        expect(validatePhoneNumber(phone)).toBe(true);
      });
    });

    it('should return false for phone numbers starting with + but containing multiple + symbols', () => {
      const invalidPhones = [
        '++12345678',
        '+123+4567890',
        '+123456+7890',
        '+++12345678',
      ];

      invalidPhones.forEach((phone) => {
        expect(validatePhoneNumber(phone)).toBe(false);
      });
    });

    it('should return false for phone numbers starting with + but containing non-digit characters after', () => {
      const invalidPhones = [
        '+123-456-7890',
        '+123 456 7890',
        '+123.456.7890',
        '+123abc456',
        '+abc123',
        '+',
        '+ ',
      ];

      invalidPhones.forEach((phone) => {
        expect(validatePhoneNumber(phone)).toBe(false);
      });
    });

    it('should return true for phone numbers not starting with + and containing only digits', () => {
      const validPhones = [
        '12345678',
        '1234567890',
        '123456789012345',
        '0',
        '123',
      ];

      validPhones.forEach((phone) => {
        expect(validatePhoneNumber(phone)).toBe(true);
      });
    });

    it('should return false for phone numbers not starting with + but containing non-digit characters', () => {
      const invalidPhones = [
        '',
        '123-456-7890',
        '123 456 7890',
        '123.456.7890',
        '123abc456',
        'abc123',
        'abc',
        ' ',
        '(123) 456-7890',
      ];

      invalidPhones.forEach((phone) => {
        expect(validatePhoneNumber(phone)).toBe(false);
      });
    });
  });

  describe('validatePhoneNumberLength', () => {
    it('should return true for phone numbers with + and valid length (8-15 digits)', () => {
      const validPhones = [
        '+12345678',      // 8 digits
        '+1234567890',    // 10 digits
        '+123456789012',  // 12 digits
        '+123456789012345', // 15 digits
      ];

      validPhones.forEach((phone) => {
        expect(validatePhoneNumberLength(phone)).toBe(true);
      });
    });

    it('should return false for phone numbers with + and invalid length (<8 digits)', () => {
      const invalidPhones = [
        '+',
        '+1',
        '+123',
        '+1234567', // 7 digits
      ];

      invalidPhones.forEach((phone) => {
        expect(validatePhoneNumberLength(phone)).toBe(false);
      });
    });

    it('should return false for phone numbers with + and invalid length (>15 digits)', () => {
      const invalidPhones = [
        '+1234567890123456',  // 16 digits
        '+12345678901234567', // 17 digits
        '+12345678901234567890', // 20 digits
      ];

      invalidPhones.forEach((phone) => {
        expect(validatePhoneNumberLength(phone)).toBe(false);
      });
    });

    it('should return true for phone numbers without + and valid length (8-15 digits)', () => {
      const validPhones = [
        '12345678',      // 8 digits
        '1234567890',    // 10 digits
        '123456789012',  // 12 digits
        '123456789012345', // 15 digits
      ];

      validPhones.forEach((phone) => {
        expect(validatePhoneNumberLength(phone)).toBe(true);
      });
    });

    it('should return false for phone numbers without + and invalid length (<8 digits)', () => {
      const invalidPhones = [
        '',
        '0',
        '123',
        '1234567', // 7 digits
      ];

      invalidPhones.forEach((phone) => {
        expect(validatePhoneNumberLength(phone)).toBe(false);
      });
    });

    it('should return false for phone numbers without + and invalid length (>15 digits)', () => {
      const invalidPhones = [
        '1234567890123456',  // 16 digits
        '12345678901234567', // 17 digits
        '12345678901234567890', // 20 digits
      ];

      invalidPhones.forEach((phone) => {
        expect(validatePhoneNumberLength(phone)).toBe(false);
      });
    });
  });

  describe('validateRetryLimit', () => {
    it('should return true for valid positive integers', () => {
      const validValues = [
        '1',
        '10',
        '100',
        '999',
        '123456789',
      ];

      validValues.forEach((value) => {
        expect(validateRetryLimit(value)).toBe(true);
      });
    });

    it('should return false for invalid format (non-digits)', () => {
      const invalidValues = [
        '',
        'abc',
        '123abc',
        'abc123',
        '12.34',
        '12.0',
        '12,34',
        '12-34',
        '12 34',
        '12@34',
        ' ',
        ' 123',
        '123 ',
      ];

      invalidValues.forEach((value) => {
        expect(validateRetryLimit(value)).toBe(false);
      });
    });

    it('should return false for zero', () => {
      expect(validateRetryLimit('0')).toBe(false);
    });

    it('should return false for negative numbers (represented as string with minus)', () => {
      // Note: The regex /^\d+$/ will reject negative numbers since they contain '-'
      // So '-1' will fail the regex test before reaching the parseInt check
      expect(validateRetryLimit('-1')).toBe(false);
      expect(validateRetryLimit('-10')).toBe(false);
    });

    it('should handle edge cases with decimal-like strings', () => {
      // These should fail the regex test
      expect(validateRetryLimit('1.0')).toBe(false);
      expect(validateRetryLimit('1.5')).toBe(false);
      expect(validateRetryLimit('.5')).toBe(false);
    });

    it('should handle very large numbers', () => {
      // Very large numbers that are still valid integers
      expect(validateRetryLimit('999999999')).toBe(true);
      expect(validateRetryLimit('2147483647')).toBe(true); // Max 32-bit integer
    });
  });
});








