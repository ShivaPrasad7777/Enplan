import React from 'react';

export default function ActionButton(props: any) {
  const { text, onClick, disabled, icon } = props;
  return (
    <button aria-label={text} disabled={disabled} onClick={onClick}>
      {icon && <span data-testid="icon-mock">icon</span>}
      {text}
    </button>
  );
}
