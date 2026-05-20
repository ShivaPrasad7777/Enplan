import React from 'react';

const TextField = ({ label, value, onChange, disabled, required, placeholder, width, ...props }: any) => {
  return (
    <div data-testid="text-field">
      {label && <label>{label}</label>}
      <input
        data-testid={"input-" + (label || 'text')}
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        style={{ width }}
      />
    </div>
  );
};

export default TextField;

