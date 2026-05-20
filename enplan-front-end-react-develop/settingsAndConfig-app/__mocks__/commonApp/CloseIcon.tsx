import React from 'react';

export default function MockCloseIcon(props: any) {
  return <button data-testid="close-icon" onClick={props.onClick} aria-label={props.ariaLabel} />;
}
