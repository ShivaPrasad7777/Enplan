import React from 'react';

const DarkTooltip: React.FC<any> = ({ children, title }) => (
  <span data-testid="mock-dark-tooltip" title={title}>
    {children}
  </span>
);

export default DarkTooltip;
