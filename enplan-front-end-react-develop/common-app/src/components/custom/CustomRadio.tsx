import React from 'react';
import { Radio, RadioProps } from '@mui/material';
import './CustomRadio.scss';

export interface CustomRadioProps extends Omit<RadioProps, 'classes'> {
  className?: string;
  fakeDisabled?: boolean; // new prop to simulate disabled
}

const CustomRadio: React.FC<CustomRadioProps> = ({ className = '', fakeDisabled = false, disabled, onClick, onChange, ...props }) => {
  // If fakeDisabled is true, do not pass disabled to Radio, but add class and block events
  const isDisabled = fakeDisabled || disabled;
  const handleClick = (e: React.MouseEvent) => {
    if (isDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (onClick) onClick(e);
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    if (isDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (onChange) onChange(e, checked);
  };
  return (
    <span
      className={`custom-radio-wrapper${isDisabled ? ' custom-radio__disabled' : ''}`}
      style={isDisabled ? { cursor: 'not-allowed' } : {}}
    >
      <Radio
        {...props}
        disabled={false}
        className={`custom-radio ${className}`}
        classes={{
          root: 'custom-radio__root',
          checked: 'custom-radio__checked',
          disabled: 'custom-radio__disabled',
        }}
        onClick={handleClick}
        onChange={handleChange}
        tabIndex={isDisabled ? -1 : props.tabIndex}
      />
    </span>
  );
};

export default CustomRadio;
