import React from 'react';

export default function ToggleSwitch({ isOn, handleToggle, disabled }: any) {
  return (
    <button data-testid="toggle" data-on={isOn} disabled={disabled} onClick={() => handleToggle()}>
      {isOn ? 'on' : 'off'}
    </button>
  );
}
