import React from 'react';
import { Box } from '@mui/material';
import CustomTooltip from 'commonApp/CustomTooltip';

interface ProcessGroupBoxIconButtonProps {
  icon: React.ReactNode;
  tooltip: string;
  onClick: (e?: React.MouseEvent) => void;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  disabled?: boolean;
}

/**
 * Reusable icon button component with tooltip
 * Eliminates duplication of icon button styling
 */
export const ProcessGroupBoxIconButton: React.FC<ProcessGroupBoxIconButtonProps> = ({
  icon,
  tooltip,
  onClick,
  placement = 'right',
  disabled = false,
}) => {
  // Note: `disabled` now prevents click handlers, updates cursor/opacity,
  // and sets `aria-disabled`. This makes the icon buttons behave like real
  // disabled controls (used when a box is disabled so header icons match
  // menu/toolbar gating rules).
  return (
    <CustomTooltip title={tooltip} placement={placement}>
      <Box
        component="button"
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          if (disabled) return;
          onClick(e);
        }}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '32px',
          height: '32px',
          padding: '4px',
          border: 'none',
          backgroundColor: 'transparent',
          cursor: disabled ? 'not-allowed' : 'pointer',
          borderRadius: '4px',
          opacity: disabled ? 0.5 : 1,
          pointerEvents: disabled ? 'none' : 'auto',
          '&:hover': {
            backgroundColor: disabled ? 'transparent' : '#f0f0f0',
          },
        }}
        aria-disabled={disabled}
      >
        {icon}
      </Box>
    </CustomTooltip>
  );
};

