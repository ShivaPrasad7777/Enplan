export type ValidationRule =
  | { type: 'required'; message?: string }
  | { type: 'minLength'; value: number; message?: string }
  | { type: 'maxLength'; value: number; message?: string }
  | { type: 'pattern'; value: RegExp; message?: string }
  | { type: 'custom'; validate: (v: any) => boolean; message?: string };

export interface ValidationResult {
  error: boolean;
  message?: string;
}

import {
  validateRequired,
  validateMinLength,
  validateMaxLength,
  validatePattern,
  validateCustom
} from './validationHelpers';

export function runValidation(value: any, rules?: ValidationRule[]): ValidationResult {
  if (!rules || rules.length === 0) return { error: false };

  for (const rule of rules) {
    let result: ValidationResult | null = null;
    switch (rule.type) {
      case 'required':
        result = validateRequired(value, rule.message);
        break;
      case 'minLength':
        result = validateMinLength(value, rule.value, rule.message);
        break;
      case 'maxLength':
        result = validateMaxLength(value, rule.value, rule.message);
        break;
      case 'pattern':
        result = validatePattern(value, rule.value, rule.message);
        break;
      case 'custom':
        result = validateCustom(value, rule.validate, rule.message);
        break;
      default:
        break;
    }
    if (result) return result;
  }
  return { error: false };
}

export default runValidation;
