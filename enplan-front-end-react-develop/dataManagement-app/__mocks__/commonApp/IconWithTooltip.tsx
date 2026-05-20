import React from 'react';

export default function IconWithTooltip({ title, description, placement, enterDelay, leaveDelay, icon }: any) {
  return (
    <div data-testid="mock-icon-tooltip" data-title={typeof title === 'string' ? title : ''}>
      {icon}
    </div>
  );
}
