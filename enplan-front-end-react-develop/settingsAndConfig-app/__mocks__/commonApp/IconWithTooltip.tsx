import React from 'react';

export default function IconWithTooltip(props: any) {
  return (
    <div data-testid="custom-tooltip" title={props.title}>
      <span data-testid="custom-tooltip-title">{String(props.title)}</span>
      {props.icon || props.children}
    </div>
  );
}
