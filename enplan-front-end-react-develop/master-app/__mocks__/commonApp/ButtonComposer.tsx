import React from 'react';

export default function ButtonComposer({ buttons }: any) {
  return (
    <div data-testid="button-composer">
      {buttons.map((b: any) => (
        <div key={b.id}>
          <button data-testid={b.id} onClick={b.onClick} disabled={b.disabled}>{b.id}</button>
          <div data-testid={`icon-${b.id}`}>{b.icon}</div>
        </div>
      ))}
    </div>
  );
}

export type ComposerButton = any;
