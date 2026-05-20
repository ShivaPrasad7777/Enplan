import { useState } from 'react';

/**
 * Options for `useFormFieldState`.
 * Kept as JSDoc to avoid requiring TypeScript parsing in Babel.
 * @typedef {Object} UseFormFieldStateOptions
 * @property {string|null|undefined} [value]
 * @property {string} [placeholder]
 * @property {boolean} [disabled]
 * @property {boolean} [readOnly]
 */

/**
 * Shared hook for form field state.
 * @param {UseFormFieldStateOptions} options
 */
// @ts-ignore Allow implicit any on destructured param (JSDoc provides guidance)
export const useFormFieldState = ({ value, placeholder = '', disabled = false, readOnly = false }) => {
  const [isFocused, setIsFocused] = useState(false);

  const isEmpty = value === '' || value == null;

  const displayValue = disabled && isEmpty ? placeholder : value ?? '';

  const showPlaceholder = !isFocused && isEmpty && !disabled;

  const getInputClassName = () => {
    if (disabled) {
      return 'form-field__input form-field__input--disabled';
    }
    if (readOnly) {
      return 'form-field__input form-field__input--readonly';
    }
    return 'form-field__input';
  };

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  return {
    isFocused,
    displayValue,
    showPlaceholder,
    getInputClassName,
    handleFocus,
    handleBlur,
  };
};

export default useFormFieldState;
