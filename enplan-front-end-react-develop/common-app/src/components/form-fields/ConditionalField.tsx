import React from 'react';
import TextField from './TextField';
import ReadOnlyTextField from './ReadOnlyTextField';

type ConditionalFieldProps = {
  EditableComponent?: React.ComponentType<any>;
  readOnly?: boolean;
  disabled?: boolean;
  [key: string]: any;
};

const ConditionalField: React.FC<ConditionalFieldProps> = ({ EditableComponent, readOnly, disabled, ...props }) => {
  // If disabled or explicitly readOnly, render the ReadOnlyTextField to maintain consistent read-only visuals
  if (disabled || readOnly) {
    return <ReadOnlyTextField {...props} />;
  }

  const Editable = EditableComponent || TextField;
  return <Editable {...props} />;
};

export default ConditionalField;
