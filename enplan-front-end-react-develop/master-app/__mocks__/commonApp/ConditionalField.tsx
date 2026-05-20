import React from 'react';

export default function ConditionalField({ label, value, onChange, placeholder }: any) {
  return (
    <div>
      <label>{label}</label>
      <input placeholder={placeholder || label} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
