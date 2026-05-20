import React from 'react';
import ActionButton from 'commonApp/ActionButton';
import { Add } from '@carbon/icons-react';
import CustomTooltip from 'commonApp/CustomTooltip';
import { ICON_BUTTON_SX } from './ProcessGroupBoxSharedComponents';

interface AddPropertyButtonProps {
  onClick: () => void;
  marginLeft?: string;
  className?: string;
}

/**
 * Shared Add Property Button component
 * Extracted to reduce duplication
 */
export const AddPropertyButton: React.FC<AddPropertyButtonProps> = ({ onClick, marginLeft = '180px', className }) => {
  return (
    <CustomTooltip title="Add Property" placement="top">
      <ActionButton
        aria-label="Add Property"
        disableRipple
        onClick={onClick}
        icon={<Add size={18} />}
        // ensure icon/text use white color and preserve existing icon button styles
        textColor="#ffffff"
        className={className}
        sx={{
          ...ICON_BUTTON_SX,
          marginLeft,
          width: 'auto',
          minWidth: 'auto',
          padding: '6px',
        }}
      />
    </CustomTooltip>
  );
};

