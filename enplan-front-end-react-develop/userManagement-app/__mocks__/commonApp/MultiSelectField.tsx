import React from 'react';

const MultiSelectField = ({ 
  label, 
  value, 
  onChange, 
  error, 
  errorMessage, 
  placeholder, 
  required, 
  disabled,
  options,
  noOptionsMessage
}: any) => {
  const toValue = (option: any) => {
    if (option === null || option === undefined) return '';
    if (typeof option === 'string' || typeof option === 'number') return String(option);
    if (typeof option.value !== 'undefined') return String(option.value);
    if (typeof option.label !== 'undefined') return String(option.label);
    try { return JSON.stringify(option); } catch (e) { return String(option); }
  };

  const toLabel = (option: any) => {
    if (option === null || option === undefined) return '';
    if (typeof option === 'string' || typeof option === 'number') return String(option);
    if (typeof option.label !== 'undefined') return String(option.label);
    if (typeof option.value !== 'undefined') return String(option.value);
    try { return JSON.stringify(option); } catch (e) { return String(option); }
  };

  const handleChange = (e: any) => {
    // Convert to array for multi-select
    const selectedValues = Array.from(e.target.selectedOptions, (option: any) => option.value);
    onChange && onChange(selectedValues);
  };

  // Ensure value is always an array of primitive strings
  const safeValue = Array.isArray(value) ? value.map(v => toValue(v)) : (value ? [toValue(value)] : []);

  return (
    <div data-testid={`form-field-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
      <label>{label} {required && '*'}</label>
      <select
        multiple
        value={safeValue}
        onChange={handleChange}
        disabled={disabled}
        data-testid={`multiselect-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
      >
        {(options || []).length === 0 && (
          <option disabled>{noOptionsMessage || 'No options available'}</option>
        )}
        {(options || []).map((option: any, idx: number) => {
          const optValue = toValue(option);
          const optLabel = toLabel(option);
          return <option key={`${optValue}-${idx}`} value={optValue}>{optLabel}</option>;
        })}
      </select>
      {error && (
        <div data-testid={`error-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>{errorMessage}</div>
      )}
      {disabled && placeholder && (
        <div data-testid="disabled-message">{placeholder}</div>
      )}
    </div>
  );
};

export default MultiSelectField;
