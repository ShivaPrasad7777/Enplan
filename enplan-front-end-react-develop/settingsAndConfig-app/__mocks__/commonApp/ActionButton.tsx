import React from 'react';

const MockAction = ({ text, onClick, disabled, icon, ...rest }: any) => (
  React.createElement('button', { 'data-testid': 'mock-action-button', onClick: () => onClick && onClick(), disabled, ...rest }, text || null)
);

export default MockAction;
