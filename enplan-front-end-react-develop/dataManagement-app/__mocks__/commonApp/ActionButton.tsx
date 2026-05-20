import React from 'react';

// Jest mock for `commonApp/ActionButton` used across many tests.
// Extended to forward common DOM props and aria attributes so tests
// can query and interact with menu items and header buttons reliably
// without rendering the full production UI component.
export default function ActionButton(props: any) {
  const { text, onClick, disabled, className, children, onMouseEnter, onMouseLeave, onMouseDown, onMouseUp, role, ariaDisabled } = props;
  // Forward safe DOM props and `role` so tests can query menuitems
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={className}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      role={role}
      aria-disabled={ariaDisabled}
    >
      <span onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
        {text ?? children}
      </span>
    </button>
  );
}
