import React from 'react';

export const FormFieldWrapper: React.FC<any> = ({ children }) => <div data-testid="form-wrapper-mock">{children}</div>;

export const useFormFieldState = ({ value, placeholder = '', disabled = false, readOnly = false }: any) => {
  const displayValue = value !== undefined ? value : '';
  const showPlaceholder = !!placeholder;
  const getInputClassName = () => 'mock-input-class';
  const handleFocus = jest.fn();
  const handleBlur = jest.fn();
  return { displayValue, showPlaceholder, getInputClassName, handleFocus, handleBlur };
};

export default { FormFieldWrapper, useFormFieldState };
