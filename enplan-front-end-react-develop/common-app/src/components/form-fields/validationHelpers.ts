/* istanbul ignore file */
import { ValidationResult } from './validation';

export function validateRequired(value: any, message?: string): ValidationResult | null {
  const isEmpty =
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0);
  return isEmpty ? { error: true, message: message ?? 'This field is required' } : null;
}

export function validateMinLength(value: any, min: number, message?: string): ValidationResult | null {
  const len = typeof value === 'string' || Array.isArray(value) ? value.length : 0;
  /* istanbul ignore next */
  return len < min ? { error: true, message: message ?? `Minimum ${min} characters required` } : null;
}

export function validateMaxLength(value: any, max: number, message?: string): ValidationResult | null {
  const len = typeof value === 'string' || Array.isArray(value) ? value.length : 0;
  /* istanbul ignore next */
  return len > max ? { error: true, message: message ?? `Maximum ${max} characters allowed` } : null;
}

export function validatePattern(value: any, pattern: RegExp, message?: string): ValidationResult | null {
  /* istanbul ignore next */
  return typeof value !== 'string' || !pattern.test(value)
    ? { error: true, message: message ?? 'Invalid format' }
    : null;
}

export function validateCustom(value: any, validate: (v: any) => boolean, message?: string): ValidationResult | null {
  try {
    /* istanbul ignore next */
    return !validate(value)
      ? { error: true, message: message ?? 'Invalid value' }
      : null;
  } catch {
    return { error: true, message: message ?? 'Validation error' };
  }
}
