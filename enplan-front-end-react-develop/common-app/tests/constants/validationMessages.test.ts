import {
  PHONE_NUMBER_ERRORS,
  PHONE_NUMBER_REQUIRED,
  PHONE_NUMBER_NUMERIC,
  PHONE_NUMBER_LENGTH,
  EMAIL_ERRORS,
  EMAIL_REQUIRED,
  EMAIL_INVALID,
  REQUIRED_FIELD,
  UNIQUE_FIELD,
  MAX_LENGTH_FIELD,
  MIN_LENGTH_FIELD,
} from '../../src/constants/validationMessages';

describe('validationMessages constants and helpers', () => {
  test('phone number error constants are exposed and consistent', () => {
    expect(PHONE_NUMBER_ERRORS.required).toBe(PHONE_NUMBER_REQUIRED);
    expect(PHONE_NUMBER_ERRORS.numeric).toBe(PHONE_NUMBER_NUMERIC);
    expect(PHONE_NUMBER_ERRORS.length).toBe(PHONE_NUMBER_LENGTH);
  });

  test('email error constants are exposed and consistent', () => {
    expect(EMAIL_ERRORS.required).toBe(EMAIL_REQUIRED);
    expect(EMAIL_ERRORS.invalid).toBe(EMAIL_INVALID);
  });

  test('REQUIRED_FIELD returns expected message', () => {
    expect(REQUIRED_FIELD('Name')).toBe('Name is required');
  });

  test('UNIQUE_FIELD returns expected message', () => {
    expect(UNIQUE_FIELD('Username')).toBe('Username must be unique.');
  });

  test('MAX_LENGTH_FIELD and MIN_LENGTH_FIELD return expected messages', () => {
    expect(MAX_LENGTH_FIELD(10)).toBe('Field length exceeded — maximum allowed is 10 characters.');
    expect(MIN_LENGTH_FIELD(3)).toBe('Field length is too short — minimum required is 3 characters.');
  });
});
import {
  PHONE_NUMBER_ERRORS,
  PHONE_NUMBER_REQUIRED,
  PHONE_NUMBER_NUMERIC,
  PHONE_NUMBER_LENGTH,
  EMAIL_ERRORS,
  EMAIL_REQUIRED,
  EMAIL_INVALID,
  REQUIRED_FIELD,
  UNIQUE_FIELD,
  MAX_LENGTH_FIELD,
  MIN_LENGTH_FIELD,
} from '../../src/constants/validationMessages';

describe('validationMessages constants and helpers', () => {
  test('phone number error constants are exposed and consistent', () => {
    expect(PHONE_NUMBER_ERRORS.required).toBe(PHONE_NUMBER_REQUIRED);
    expect(PHONE_NUMBER_ERRORS.numeric).toBe(PHONE_NUMBER_NUMERIC);
    expect(PHONE_NUMBER_ERRORS.length).toBe(PHONE_NUMBER_LENGTH);
  });

  test('email error constants are exposed and consistent', () => {
    expect(EMAIL_ERRORS.required).toBe(EMAIL_REQUIRED);
    expect(EMAIL_ERRORS.invalid).toBe(EMAIL_INVALID);
  });

  test('REQUIRED_FIELD returns expected message', () => {
    expect(REQUIRED_FIELD('Name')).toBe('Name is required');
  });

  test('UNIQUE_FIELD returns expected message', () => {
    expect(UNIQUE_FIELD('Username')).toBe('Username must be unique.');
  });

  test('MAX_LENGTH_FIELD and MIN_LENGTH_FIELD return expected messages', () => {
    expect(MAX_LENGTH_FIELD(10)).toBe('Field length exceeded — maximum allowed is 10 characters.');
    expect(MIN_LENGTH_FIELD(3)).toBe('Field length is too short — minimum required is 3 characters.');
  });
});
