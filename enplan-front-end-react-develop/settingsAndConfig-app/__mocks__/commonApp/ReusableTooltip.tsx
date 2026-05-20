import React from 'react';

const ReusableTooltip = (props: any) => {
  return React.createElement('div', { 
    'data-testid': 'reusable-tooltip', 
    title: props.title 
  }, props.children);
};

export default ReusableTooltip;
