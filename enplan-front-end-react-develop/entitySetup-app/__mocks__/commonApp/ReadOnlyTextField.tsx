import React from 'react';

const ReadOnlyTextField = React.forwardRef<HTMLInputElement, any>((props, ref) => (
  <input
    ref={ref}
    data-testid="text-field"
    value={props.value || ''}
    readOnly={props.readOnly}
    onChange={(e) => props.onChange && props.onChange(e.target.value)}
    onClick={(e) => props.onClick && props.onClick(e)}
    disabled={props.disabled}
    placeholder={props.placeholder}
    required={props.required}
    style={props.style}
    width={props.width}
  />
));

export default ReadOnlyTextField;
