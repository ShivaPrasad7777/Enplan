import React from 'react';
import { Box, TextField as MuiTextField, InputAdornment, IconButton } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import './styles.scss';
import runValidation, { ValidationRule } from './validation';

// Helper to build the visibility toggle adornment. Extracted to reduce
// cognitive complexity inside the main component.
function buildVisibilityAdornment(
  showValue: boolean,
  setShowValue: React.Dispatch<React.SetStateAction<boolean>>,
  // Note: `withVisibilityToggle` is allowed to be `undefined` here so the
// helper can be used safely when the prop isn't provided. We also accept
// `inputRef` and `cursorPositionRef` so the toggle can capture/restore
// the input's cursor position and focus when visibility changes.
  withVisibilityToggle: boolean | undefined,
  inputRef: React.RefObject<HTMLInputElement | null>,
  cursorPositionRef: { current: { start: number; end: number; wasFocused: boolean } | null },
) {
  if (!withVisibilityToggle) return undefined;

  // Capture cursor/focus state before toggling so we can restore it after toggle
  const handleToggle = () => {
    // Capture cursor position and focus state before toggle
    if (inputRef.current) {
      const start = inputRef.current.selectionStart ?? 0;
      const end = inputRef.current.selectionEnd ?? 0;
      const wasFocused = document.activeElement === inputRef.current;
      cursorPositionRef.current = { start, end, wasFocused };
    }
    setShowValue((s) => !s);
  };

  return (
    <InputAdornment position="end">
      <IconButton
        aria-label={showValue ? 'Hide value' : 'Show value'}
        // Use a dedicated handler that captures cursor/focus state before
        // toggling. This allows restoring selection after changing input type.
        onClick={handleToggle}
        onMouseDown={(e) => e.preventDefault()}
        edge="end"
        size="small"
        sx={{ padding: '3px', transform: 'translateX(-8px)', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' } }}
      >
        {showValue ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
      </IconButton>
    </InputAdornment>
  );
}

// Helper to resolve the input `type`. Extracted to keep the main component
// simpler for static analysis and readability.
function resolveInputType(type: string, withVisibilityToggle: boolean, showValue: boolean) {
  if (!withVisibilityToggle) return type;
  return showValue ? 'text' : 'password';
}

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  helperText?: string;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  error?: boolean;
  errorMessage?: string;
  width?: string | number;
  /**
   * Input type (e.g. 'text', 'password'). Defaults to 'text'.
   */
  type?: string;
  /**
   * If true, show a view / view-off toggle in the field.
   */
  withVisibilityToggle?: boolean;
    /**
   * Props forwarded to the underlying input element (e.g. autoComplete, onPaste).
   */
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
  validationRules?: ValidationRule[];
  /**
   * Optional end adornment rendered at the end of the input (e.g. icon button).
   */
  endAdornment?: React.ReactNode;
}

const TextField: React.FC<TextFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = '',
  disabled = false,
  readOnly = false,
  helperText,
  required = false,
  fullWidth = true,
  size = 'small',
  error = false,
  errorMessage,
  width = '100%',
  type = 'text',
  withVisibilityToggle = false,
  inputProps = {},
  validationRules,
  endAdornment,
}) => {
  // Show placeholder as value when field is disabled and empty
  const displayValue = disabled && (value === '' || value === undefined || value === null) ? placeholder : value;
  const [showValue, setShowValue] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const cursorPositionRef = React.useRef<{ start: number; end: number; wasFocused: boolean } | null>(null);

  // Restore cursor position after visibility toggle
  React.useEffect(() => {
    if (cursorPositionRef.current && inputRef.current) {
      const { start, end, wasFocused } = cursorPositionRef.current;
      // Only restore if the input was focused when the toggle was clicked
      if (wasFocused) {
        // Use requestAnimationFrame to avoid visible cursor jump
        requestAnimationFrame(() => {
          if (inputRef.current) {
            inputRef.current.setSelectionRange(start, end);
          }
        });
      }
      cursorPositionRef.current = null;
    }
  }, [showValue]);

  // Compute the base input style and merge with incoming props
  const inputStyle: React.CSSProperties = {
    fontSize: '12px',
    color: disabled ? '#9E9E9E' : '#5F6368',
    fontWeight: 400,
    fontFamily:
      'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    userSelect: (disabled || readOnly) ? 'none' : 'auto',
  };

  //added new properties to the visibility toggle helper so it can manage cursor position and focus when toggling input type. This ensures a smoother user experience when showing/hiding password fields.
  const visibilityAdornment = buildVisibilityAdornment(showValue, setShowValue, withVisibilityToggle, inputRef, cursorPositionRef);

  // Merge incoming inputProps with our defaults. Inline style from props
  // is merged so we preserve our intended styles.
  const mergedStyle = {
    ...inputStyle,
    // Use nullish coalescing so intentionally-provided falsy values
    // (e.g. 0 or '') are preserved. `||` would treat them as missing.
    ...(inputProps.style ?? {}),
  };

  // Safely default `inputProps` to an empty object when it's null/undefined
  // so destructuring doesn't throw. Using `??` avoids treating other
  // falsy values (like empty string) as absent.
  const { style: _discardStyle, ...restInputProps } = (inputProps ?? {}) as Record<string, unknown>;

  const inputSlot: any = {
    readOnly: disabled || readOnly,
    style: mergedStyle,
    ...restInputProps,
  };

  // Combine external endAdornment with visibility toggle (if present).
  const combinedEndAdornment = (() => {
    if (endAdornment && visibilityAdornment) {
      return (
        <>
          {endAdornment}
          {visibilityAdornment}
        </>
      );
    }
    // Prefer an explicit `endAdornment` when provided. The nullish coalescing
    // operator ensures we only fall back to the visibility toggle when
    // `endAdornment` is `null` or `undefined` (not for other falsy values).
    return endAdornment ?? visibilityAdornment;
  })();

  const resolvedType = resolveInputType(type, withVisibilityToggle, showValue);

  const validationResult = runValidation(value, validationRules);
  const computedError = validationResult.error;
  const computedErrorMessage = validationResult.message;

  // When field is disabled or readOnly we should not show error visuals
  const finalError = !(disabled || readOnly) && (error || computedError);

  let finalErrorMessage: string | undefined = undefined;
  if (disabled || readOnly) {
    finalErrorMessage = undefined;
  } else if (error && errorMessage) {
    finalErrorMessage = errorMessage;
  } else if (computedError) {
    finalErrorMessage = computedErrorMessage;
  } else {
    finalErrorMessage = errorMessage;
  }

  return (
    <Box sx={{ width }} className={required ? 'form-field form-field--required' : 'form-field'}>
      <label className="form-field__label">{label}</label>
      <MuiTextField
        fullWidth={fullWidth}
        value={displayValue}
        onChange={(e) => onChange(e.target.value)}
        variant="outlined"
        size={size}
        disabled={false} // Don't use Material-UI's disabled state
        helperText={helperText}
        required={required}
        error={finalError}
        placeholder={disabled ? '' : placeholder}
        className={`form-field__input ${disabled ? 'form-field__input--disabled' : ''} ${readOnly ? 'form-field__input--readonly' : ''}`}
        type={resolvedType}
        // Forward the input ref so callers/helpers can read/set selection and
        // focus. This enables restoring the cursor after toggling visibility.
        inputRef={inputRef}
        // `inputProps` and `InputProps` are deprecated in our MUI setup; use `slotProps.input`
        slotProps={{
          input: {
            ...inputSlot,
            endAdornment: combinedEndAdornment,
          },
        }}
      />
      {finalError && finalErrorMessage && (
        <Box className="form-field__error-message">
          {finalErrorMessage}
        </Box>
      )}
    </Box>
  );
};

export default TextField;
