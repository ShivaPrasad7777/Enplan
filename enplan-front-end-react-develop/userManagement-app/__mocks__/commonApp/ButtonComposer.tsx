import React from 'react';

export default function MockButtonComposer({ buttons }: any) {
  return (
    <div>
      {Array.isArray(buttons) && buttons.map((b: any) => (
        <button
          key={b.id}
          data-testid={`composer-button-${b.id}`}
          onClick={() => { if (!b.disabled && b.onClick) b.onClick(); }}
          disabled={b.disabled}
          style={b.sx}
        >
          {b.icon}
          {b.text}
        </button>
      ))}
    </div>
  );
}

export type ComposerButton = any;
