import React from 'react';

const MockSelectField = ({ label, value, onChange, options, placeholder, disabled, required, width }: any) => {
  return (
    <div data-testid="select-field">
      <label>{label}</label>
      <select
        data-testid={"select-" + (label || 'select')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required={required}
        style={{ width }}
      >
        <option value="">{placeholder}</option>
        {options?.map((option: any) => {
          const optValue = typeof option === 'string' ? option : option.value;
          const optLabel = typeof option === 'string' ? option : option.label;
          return (
            <option key={optValue} value={optValue}>
              {optLabel}
            </option>
          );
        })}
      </select>
    </div>
  );
};

export default MockSelectField;



