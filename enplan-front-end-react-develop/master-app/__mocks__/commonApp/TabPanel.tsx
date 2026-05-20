import React from 'react';

export default ({ children, value, index, idBase, labelBase, ...other }: any) => (
  React.createElement('div', {
    'data-testid': 'mock-shared',
    'data-value': String(value),
    'data-index': String(index),
    'data-idbase': idBase,
    'data-labelbase': labelBase,
    'data-other': JSON.stringify(other),
  }, children)
);
