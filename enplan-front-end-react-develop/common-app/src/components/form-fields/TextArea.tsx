import React from 'react';
import useFormFieldState from './useFormFieldState';
import { Box, TextareaAutosize } from '@mui/material';
import './styles.scss';

interface TextAreaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  error?: boolean;
  errorMessage?: string;
  width?: string | number;
}

const TextArea: React.FC<TextAreaProps> = ({
  label,
  value,
  onChange,
  placeholder = '',
  disabled = false,
  readOnly = false,
  required = false,
  error = false,
  errorMessage,
  width = '100%',
}) => {
  // Use shared hook for common field state/behavior
  const {
    isFocused,
    displayValue,
    showPlaceholder,
    getInputClassName,
    handleFocus,
    handleBlur,
  } = useFormFieldState({ value, placeholder, disabled, readOnly });

  // Build style object for TextareaAutosize (matching TextField input styles)
  // Fixed height of 95px, no resize (manual or automatic)
  // Scrollable with hidden scrollbar
  const textareaStyle: React.CSSProperties = {
    width: '100%',
    height: '95px',
    boxSizing: 'border-box',
    resize: 'none', // Disable both manual and automatic resize
    border: 'none',
    outline: 'none',
    background: 'transparent',
    padding: '8px 12px',
    fontSize: '12px',
    fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: disabled ? '#9E9E9E' : '#5F6368',
    fontWeight: 400,
    userSelect: (disabled || readOnly) ? 'none' : 'auto',
    overflow: 'auto', // Allow scrolling if content exceeds height
    // Hide scrollbar while maintaining scroll functionality
    scrollbarWidth: 'none', // Firefox
    msOverflowStyle: 'none', // IE and Edge
  };

  return (
    <Box  
      sx={{ 
        width: width,
        gridColumn: 'span 2', // Spans 2 grid columns to fill remaining space
      }} 
      className={required ? 'form-field form-field--required' : 'form-field'}
    >
      <label className="form-field__label">{label}</label>

      <Box className={getInputClassName()}>
      <Box
          className={`MuiOutlinedInput-root MuiOutlinedInput-root--textarea ${isFocused ? 'Mui-focused' : ''} ${error ? 'Mui-error' : ''} ${disabled ? 'Mui-disabled' : ''}`}
        sx={{
          width: '100%',
            height: '95px',
          borderRadius: '8px',
          boxSizing: 'border-box',
          backgroundColor: 'white',
            position: 'relative',
          }}
      >
          <fieldset 
            className="MuiOutlinedInput-notchedOutline" 
            aria-hidden
            style={{ margin: 0, padding: 0, height: '95px'}}
          >
        <TextareaAutosize
          className="MuiInputBase-input"
          value={displayValue}
          placeholder={showPlaceholder ? placeholder : ''}
          onChange={(e) => onChange(e.target.value)}
              onFocus={handleFocus}
              onBlur={handleBlur}
              style={textareaStyle}
              readOnly={disabled || readOnly}
              onMouseDown={(disabled || readOnly) ? (e) => e.preventDefault() : undefined}
            />
          </fieldset>
        </Box>
      </Box>

      {error && errorMessage && (
        <Box className="form-field__error-message">{errorMessage}</Box>
      )}
    </Box>
  );
};

export default TextArea;
