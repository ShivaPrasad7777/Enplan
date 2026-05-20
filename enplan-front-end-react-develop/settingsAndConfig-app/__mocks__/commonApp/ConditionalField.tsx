import React from 'react';

export default function ConditionalField({ EditableComponent, ...props }: any) {
  return React.createElement(EditableComponent, props);
}
