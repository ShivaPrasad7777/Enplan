import React from 'react';

export default function ConditionalField({ label, disabled, readOnly }: any) {
  return (
    <div data-testid="ConditionalField-mock">
      {label}-{disabled ? 'disabled' : 'enabled'}-{readOnly ? 'readonly' : 'editable'}
    </div>
  );
}
