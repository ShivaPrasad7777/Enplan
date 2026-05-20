import React from 'react';

export const ENPLLogo = ({ height, ariaLabel }: any) => (
  <img alt={ariaLabel || 'logo'} height={height} data-testid="enpl-logo" />
);
