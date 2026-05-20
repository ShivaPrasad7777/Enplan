import React from 'react';
import { IconButton } from '@mui/material';
import { Close as CarbonClose } from '@carbon/icons-react';

interface CloseIconProps {
  onClick?: (e?: any) => void;
  size?: number;
  ariaLabel?: string;
  className?: string;
  sx?: any;
  bare?: boolean;
  disableHover?: boolean;
}

const CloseIcon: React.FC<CloseIconProps> = ({ onClick, size = 20, ariaLabel = 'Close', className, sx, bare = false, disableHover = false }) => {
  if (bare) {
    return <CarbonClose size={size} data-testid="close-icon" data-size={size} style={{ color: 'inherit' }} />;
  }

  return (
    <IconButton
      aria-label={ariaLabel}
      onClick={onClick}
      className={className}
      data-testid="close-icon"
      data-size={size}
      sx={{
        width: 25,
        height: 25,
        borderRadius: '8px',
        color: '#6c757d', // default color
        backgroundColor: 'transparent',
        padding: 0,
        minWidth: 0,
        '&:hover': disableHover ? { backgroundColor: 'transparent', color: '#6c757d' } : { color: '#495057', backgroundColor: '#f0f0f0' },
        ...sx,
      }}
    >
      <CarbonClose size={size} style={{ color: 'inherit' }} />
    </IconButton>
  );
};

export default CloseIcon;
