import React from 'react';
import { Box } from '@mui/material';
import CustomCheckbox from 'commonApp/CustomCheckbox';

interface PermissionCheckboxProps {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange?: (e?: any) => void;
  onClick?: () => void;
  sx?: any;
  containerSx?: any;
  ariaLabel?: string;
}

const PermissionCheckbox: React.FC<PermissionCheckboxProps> = ({
  checked,
  label,
  disabled = false,
  onChange,
  onClick,
  sx,
  containerSx,
  ariaLabel
}) => {
  return (
    <Box sx={{ display: 'flex', width: '100%' }}>
      <Box
        component="button"
        type="button"
        onClick={(e: any) => { if (onClick) onClick(); }}
        disabled={disabled}
        aria-label={ariaLabel}
        sx={{
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '12px',
          paddingRight: '12px',
          width: '100%',
          height: '100%',
          border: 'none',
          background: 'none',
          cursor: onClick ? 'pointer' : 'default',
          font: 'inherit',
          outline: 'none',
          textAlign: 'left',
          textDecoration: 'none',
          ...containerSx
        }}
      >
        <CustomCheckbox
          checked={checked}
          onChange={(e: any) => { e.stopPropagation?.(); if (onChange) onChange(e); }}
          onClick={() => { if (onClick) onClick(); }}
          label={label}
          disabled={disabled}
          sx={sx}
        />
      </Box>
    </Box>
  );
};

export default PermissionCheckbox;
