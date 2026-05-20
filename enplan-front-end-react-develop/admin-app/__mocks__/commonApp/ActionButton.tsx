import React from 'react';

interface Props {
  icon?: React.ReactNode;
  onClick?: (e?: any) => void;
  buttonProps?: Record<string, any>;
  className?: string;
}

export default function ActionButton({ icon = null, onClick = () => {}, buttonProps = {}, className = '' }: Props) {
  return (
    <button {...buttonProps} onClick={onClick} className={className}>
      {icon}
    </button>
  );
}
