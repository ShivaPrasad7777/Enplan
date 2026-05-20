import React from 'react';

const MockTextArea = ({ label, value, onChange, placeholder, disabled, required, width, minRows }: any) => {
  return (
    <div data-testid="text-area">
      <label>{label}</label>
      <textarea
        data-testid="text-area-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        style={{ width, minHeight: minRows ? `${minRows * 24}px` : undefined }}
      />
    </div>
  );
};

export default MockTextArea;
