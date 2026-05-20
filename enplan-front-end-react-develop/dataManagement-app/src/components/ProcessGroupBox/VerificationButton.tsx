import React from 'react';
import ActionButton from 'commonApp/ActionButton';
import { Checkmark } from '@carbon/icons-react';
import CustomTooltip from 'commonApp/CustomTooltip';
import { ICON_BUTTON_SX } from './ProcessGroupBoxSharedComponents';

interface VerificationButtonProps {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Shared Verification Button component
 * Extracted to reduce duplication
 */
export const VerificationButton: React.FC<VerificationButtonProps> = ({ onClick, disabled = false, className }) => {
  return (
    <CustomTooltip title="Perform Validation" placement="top">
      <ActionButton
        className={className}
        disableRipple
        onClick={onClick}
        disabled={disabled}
        icon={<Checkmark size={14} style={{ color: '#ffffff' }} />}
        sx={{
          ...ICON_BUTTON_SX,
          backgroundColor: disabled ? '#9e9e9e' : '#1976d2',
          cursor: disabled ? 'not-allowed' : 'pointer',
          width: 'auto',
          minWidth: 'auto',
          padding: '6px',
          '&:hover': {
            backgroundColor: disabled ? '#9e9e9e' : '#1565c0',
          },
          '&:disabled': {
            cursor: 'not-allowed',
            opacity: 0.6,
          },
        }}
      />
    </CustomTooltip>
  );
};

