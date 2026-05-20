import React from 'react';

export default ({ text, onClick, disabled }: any) => (
  <button onClick={onClick} disabled={disabled}>{text}</button>
);
import React from 'react';

export default function ActionButton({ text, onClick }: any) {
  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    React.createElement('button', { type: 'button', onClick }, text)
  );
}
