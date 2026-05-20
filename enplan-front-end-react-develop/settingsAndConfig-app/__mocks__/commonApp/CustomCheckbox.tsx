import React from 'react';

const CustomCheckbox = (props: any) => {
  return React.createElement('div', { 
    'data-testid': 'custom-checkbox', 
    onClick: () => props.onChange && props.onChange({ target: { checked: !props.checked } }) 
  }, props.label);
};

export default CustomCheckbox;
