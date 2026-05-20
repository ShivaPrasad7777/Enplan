import React from 'react';

export default function CustomTooltip({ children }: any) {
  return <span>{children}</span>;
}
import React from 'react';

export default function CustomTooltip({ title, children }: any) {
  return (
    <span data-testid="tooltip" data-title={title}>{children}</span>
  );
}
