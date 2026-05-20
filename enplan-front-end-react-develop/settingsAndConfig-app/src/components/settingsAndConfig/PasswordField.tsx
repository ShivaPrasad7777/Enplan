import React from 'react';
import TextField from 'commonApp/TextField';
import useFormFieldState from '../../../../common-app/src/components/form-fields/useFormFieldState';

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
  errorMessage?: string;
  width?: string | number;
  allowCopyPaste?: boolean; // Allow copy-paste operations when true
  // When true, allow text selection on mobile (enables copy/paste) even if field appears readonly/disabled
  allowCopyPasteOnMobile?: boolean;
  inputName?: string; // Unique input name to prevent browser auto-fill
  inputId?: string; // Unique input id to prevent browser auto-fill
}

const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = '',
  required = false,
  disabled = false,
  readOnly = false,
  error = false,
  errorMessage = '',
  width = '100%',
  allowCopyPaste = false, // Default to false to maintain security
  allowCopyPasteOnMobile = false,
  inputName = 'smtp-password-field',
  inputId = 'smtp-password-input',
}) => {
  // Removed unused showPassword and setShowPassword state
  const { displayValue, showPlaceholder, handleFocus, handleBlur } = useFormFieldState({ value, placeholder, disabled, readOnly });

  // Removed unused handleTogglePasswordVisibility and handleMouseDownPassword assignments

  // Consolidated clipboard handler: prevents paste/copy/cut when security
  // flags disallow it. Individual handlers delegate to this helper so their
  // implementations remain intentionally small and non-identical.
  const handleClipboardEvent = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const shouldBlock = !allowCopyPaste && !allowCopyPasteOnMobile;
    if (shouldBlock) e.preventDefault();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => handleClipboardEvent(e);
  const handleCopy = (e: React.ClipboardEvent<HTMLInputElement>) => handleClipboardEvent(e);
  const handleCut = (e: React.ClipboardEvent<HTMLInputElement>) => handleClipboardEvent(e);

  // renderAdornment removed as it was unused

  // displayValue, showPlaceholder, getInputClassName, handleFocus and handleBlur come from the shared hook

  return (
    <TextField
      label={label}
      value={displayValue}
      onChange={(v: string) => onChange(v)}
      placeholder={showPlaceholder ? placeholder : ''}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      error={error}
      errorMessage={errorMessage}
      width={width}
      type={'password'}
      withVisibilityToggle={true}
      inputProps={{
        autoComplete: 'off',
        'data-form-type': 'other',
        'data-lpignore': 'true',
        'data-1p-ignore': 'true',
        'data-bwignore': 'true',
        name: inputName,
        id: inputId,
        onPaste: handlePaste,
        onCopy: handleCopy,
        onCut: handleCut,
        onFocus: handleFocus,
        onBlur: handleBlur,
        style: {
          fontSize: '12px',
          color: disabled ? '#9E9E9E' : '#5F6368',
          fontWeight: 400,
          fontFamily:
            'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          userSelect: (disabled || readOnly) && !allowCopyPasteOnMobile ? 'none' : 'auto',
        },
      }}
    />
  );
};

export default PasswordField;

