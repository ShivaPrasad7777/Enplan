import React from 'react';

interface Props {
  text?: string;
  onClick?: () => void;
  disabled?: boolean;
  height?: string;
  textColor?: string;
  sx?: any;
  textSx?: any;
}

const ActionButton: React.FC<Props> = ({ text, onClick, disabled }) => (
  <button data-testid="mock-action-button" onClick={() => onClick && onClick()} disabled={disabled}>
    {text}
  </button>
);

export default ActionButton;
